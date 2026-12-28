import { test as base, expect } from '@playwright/test';
import fs from 'fs';
import path from 'path';
import { LoginPage } from '../pages/LoginPage';
import { DashboardPage } from '../pages/DashboardPage';
import testData from '../testdata/testdata.json';

/**
 * Fixture لتستات الصفحة الرئيسية (Dashboard):
 * - تسجيل دخول مرة واحدة بس لكل worker وإعادة استخدام الـ session (storageState)
 *   بدل ما كل تيست يعمل login (الموقع بيرفض logins كتير ورا بعض)
 * - فتح /home وتسجيل داتا الـ APIs (summary / orders / cart) في dashboard.data
 * - طباعة الـ APIs اللي التيست نفسه عملها (فلتر تاريخ / تعديل الهدف) – مش تحميل الصفحة
 * - بعد التيست: البراوزر يفضل مفتوح (page.pause) إلا لو CI أو NO_PAUSE=1
 *
 * الاستخدام:
 *   test('...', async ({ dashboard }) => { dashboard.data.summary ... })
 */
type Fixtures = {
    dashboard: DashboardPage;
};

export const test = base.extend<Fixtures, { workerStorageState: string }>({

    storageState: ({ workerStorageState }, use) => use(workerStorageState),

    workerStorageState: [async ({ browser }, use, workerInfo) => {
        const file = path.resolve(workerInfo.project.outputDir, `.auth/dashboard-worker-${workerInfo.parallelIndex}.json`);
        fs.mkdirSync(path.dirname(file), { recursive: true });

        const page = await browser.newPage({ storageState: undefined });
        const loginPage = new LoginPage(page);
        await loginPage.goto();
        await loginPage.login(testData.validUser.email, testData.validUser.password);
        await loginPage.expectLoggedIn();
        await page.context().storageState({ path: file });
        await page.close();

        await use(file);
    }, { scope: 'worker', timeout: 240_000 }],

    dashboard: async ({ page }, use) => {
        base.setTimeout(process.env.CI || process.env.NO_PAUSE === '1' ? 180_000 : 0);
        const dashboard = new DashboardPage(page);
        await dashboard.open();
        // اللوجينج بيبدأ بعد فتح الصفحة ➜ بيتطبع بس اللي التيست عمله
        // (طلب حفظ الهدف بيتطبع كامل – نتيجة فلتر التاريخ بتتطبع من التيست نفسه)
        dashboard.enableApiLogging();

        await use(dashboard);

        if (!process.env.CI && process.env.NO_PAUSE !== '1') {
            await page.pause();
        }
    },
});

export { expect };
