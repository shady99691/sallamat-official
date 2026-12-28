import { test as base, expect } from '@playwright/test';
import fs from 'fs';
import path from 'path';
import { LoginPage } from '../pages/LoginPage';
import { WalletPage } from '../pages/WalletPage';
import { WalletTopUpPage } from '../pages/WalletTopUpPage';
import { WalletTransactionsPage } from '../pages/WalletTransactionsPage';
import { WalletCampaignPage } from '../pages/WalletCampaignPage';
import testData from '../testdata/testdata.json';
import { WALLET_BASE_URL } from '../utils/env';

/**
 * Fixture لتستات المحفظة (أكونت المحفظة – walletUser في testdata.json):
 * - تسجيل دخول مرة واحدة بس لكل worker وإعادة استخدام الـ session (storageState)
 * - طباعة APIs المحفظة / الحملات في التيرمنال (Payload / Response)
 * - أمان الفلوس: "متابعة للدفع" عمره ما بيوصل للسيرفر (POST /api/wallet/top-up بيتمنع)
 * - بعد التيست: الحملات اللي التيست عملها بتتحذف / بتتوقف (الداتا ترجع زي ما كانت)
 *   وبعدها page.pause إلا لو CI أو NO_PAUSE=1
 *
 * الاستخدام:
 *   test('...', async ({ wallet }) => { ... })          // صفحة المحفظة مفتوحة
 *   test('...', async ({ topUp }) => { ... })           // صفحة الشحن مفتوحة
 *   test('...', async ({ transactions }) => { ... })    // سجل المعاملات مفتوح
 *   test('...', async ({ campaigns }) => { ... })       // الحملات (بعد login – مفيش صفحة بتتفتح)
 */
type Fixtures = {
    wallet: WalletPage;
    topUp: WalletTopUpPage;
    transactions: WalletTransactionsPage;
    campaigns: WalletCampaignPage;
    /** الـ requests اللي اتمنعت لـ /api/wallet/top-up (أمان) */
    blockedTopUps: string[];
    /** test.use({ allowRealTopUp: true }) ➜ الشحن الحقيقي مسموح في التيست ده بس (بيوصل لبوابة الدفع) */
    allowRealTopUp: boolean;
};

type WalletUser = { email: string; password: string; templateName: string; recipientPhone: string };

/** أكونت المحفظة + القالب اللي الحملات بتستخدمه + الرقم اللي الحملات اليدوية بتتبعت عليه (أرقام محددة) */
export const walletUser = (testData as unknown as { walletUser: WalletUser }).walletUser;

async function afterTest(page: import('@playwright/test').Page) {
    if (!process.env.CI && process.env.NO_PAUSE !== '1') {
        await page.pause();
    }
}

export const test = base.extend<Fixtures, { workerStorageState: string }>({

    // كل التستات في الـ worker بتستخدم نفس الـ session
    storageState: ({ workerStorageState }, use) => use(workerStorageState),

    workerStorageState: [async ({ browser }, use, workerInfo) => {
        if (!walletUser?.email) {
            throw new Error('walletUser is missing in tests/testdata/testdata.json (email / password / templateName)');
        }
        const file = path.resolve(workerInfo.project.outputDir, `.auth/wallet-worker-${workerInfo.parallelIndex}.json`);
        fs.mkdirSync(path.dirname(file), { recursive: true });

        const page = await browser.newPage({ storageState: undefined });
        const loginPage = new LoginPage(page, WALLET_BASE_URL);   // المحفظة على dev
        await loginPage.goto();
        await loginPage.login(walletUser.email, walletUser.password);
        await loginPage.expectLoggedIn();
        await page.context().storageState({ path: file });
        await page.close();

        await use(file);
    }, { scope: 'worker', timeout: 240_000 }],

    // أمان: أي "متابعة للدفع" بيتمنع قبل ما يعمل عملية شحن حقيقية
    allowRealTopUp: [false, { option: true }],

    blockedTopUps: [async ({ page, allowRealTopUp }, use) => {
        const blocked: string[] = [];
        if (allowRealTopUp) {
            console.log('⚠️  Real top-up allowed in this test');
            await use(blocked);
            return;
        }
        await page.route(/\/api\/wallet\/top-up/, async (route) => {
            if (route.request().method() === 'GET') return route.fallback();
            blocked.push(route.request().postData() ?? '');
            console.log(`🛑 Blocked top-up request: ${route.request().postData()}`);
            await route.fulfill({ status: 500, contentType: 'application/json', body: '{"message":"blocked by test"}' });
        });
        await use(blocked);
    }, { auto: true }],

    wallet: async ({ page }, use, testInfo) => {
        testInfo.setTimeout(process.env.CI || process.env.NO_PAUSE === '1' ? 180_000 : 0);
        const wallet = new WalletPage(page);
        wallet.enableApiLogging({ urlFilter: /\/api\/wallet\//, newOnly: false });
        await wallet.open();
        await use(wallet);
        await afterTest(page);
    },

    topUp: async ({ page }, use, testInfo) => {
        testInfo.setTimeout(process.env.CI || process.env.NO_PAUSE === '1' ? 180_000 : 0);
        const topUp = new WalletTopUpPage(page);
        topUp.enableApiLogging({ urlFilter: /\/api\/wallet\// });
        await topUp.open();
        await use(topUp);
        await afterTest(page);
    },

    transactions: async ({ page }, use, testInfo) => {
        testInfo.setTimeout(process.env.CI || process.env.NO_PAUSE === '1' ? 180_000 : 0);
        const transactions = new WalletTransactionsPage(page);
        await transactions.open();
        // اللوجينج بعد فتح الصفحة: بيتطبع نتيجة أكشن التيست بس (بحث / فلتر / ترتيب)
        transactions.enableApiLogging({ urlFilter: /\/api\/wallet\/transactions/, newOnly: false });
        await use(transactions);
        await afterTest(page);
    },

    campaigns: async ({ page }, use, testInfo) => {
        testInfo.setTimeout(process.env.CI ? 300_000 : 0);
        const campaigns = new WalletCampaignPage(page);
        campaigns.enableApiLogging({ urlFilter: /\/api\/(campaign|automated-campaigns|wallet)/ });

        await use(campaigns);

        // تنضيف: نحذف الحملات اليدوية اللي التيست عملها ونوقف التلقائية
        await page.unrouteAll({ behavior: 'ignoreErrors' });
        for (const name of [...campaigns.createdCampaigns]) {
            try {
                await page.keyboard.press('Escape').catch(() => {});
                await campaigns.deleteManualCampaign(name);
            } catch (e) {
                console.log(`⚠️  Cleanup: couldn't delete campaign "${name}" – ${(e as Error).message.split('\n')[0]}`);
            }
        }
        for (const name of [...campaigns.activatedAutoCampaigns]) {
            try {
                await campaigns.auto.stopCampaign(name);
            } catch (e) {
                console.log(`⚠️  Cleanup: couldn't stop auto campaign "${name}" – ${(e as Error).message.split('\n')[0]}`);
            }
        }
        await afterTest(page);
    },
});

export { expect };
