import { test as base, expect, request } from '@playwright/test';
import fs from 'fs';
import path from 'path';
import { LoginPage } from '../pages/LoginPage';
import { ManualCampaignsListPage } from '../pages/ManualCampaignsListPage';
import { AutoCampaignsListPage } from '../pages/AutoCampaignsListPage';
import type { CampaignsListPage } from '../pages/CampaignsListPage';
import testData from '../testdata/testdata.json';
import { API_URL, BASE_URL } from '../utils/env';

/**
 * Fixture لتستات فلاتر الحملات (اليدوية والتلقائية):
 * - تسجيل دخول مرة واحدة بس لكل worker وإعادة استخدام الـ session (storageState)
 *   بدل ما كل تيست يعمل login (الموقع بيرفض logins كتير ورا بعض)
 * - طباعة API القائمة في التيرمنال (Payload / Response) – نتيجة أكشن التيست بس، مش تحميل الصفحة
 * - فتح الصفحة من غير فلاتر
 * - بعد التيست: البراوزر يفضل مفتوح (page.pause) إلا لو CI أو NO_PAUSE=1
 *
 * الاستخدام:
 *   test('...', async ({ manualList }) => { ... })   // الحملات اليدوية
 *   test('...', async ({ autoList }) => { ... })     // الحملات التلقائية
 */
type Fixtures = {
    manualList: ManualCampaignsListPage;
    autoList: AutoCampaignsListPage;
};

async function openList<T extends CampaignsListPage>(listPage: T, use: (p: T) => Promise<void>) {
    base.setTimeout(process.env.CI || process.env.NO_PAUSE === '1' ? 180_000 : 0);
    await listPage.open();
    // اللوجينج بيبدأ بعد فتح الصفحة: قائمة تحميل الصفحة (من غير فلاتر) مش بتتطبع،
    // بيتطبع بس نتيجة الأكشن بتاع التيست (فلتر / بحث / ترتيب) ➜ الداتا تظهر مرة واحدة
    listPage.enableApiLogging({ urlFilter: new RegExp(listPage.config.api.replace(/[?]/g, '\\?')), newOnly: false });

    await use(listPage);

    if (!process.env.CI && process.env.NO_PAUSE !== '1') {
        await listPage.page.pause();
    }
}

/**
 * الجلسة المحفوظة لسه شغالة؟ Playwright بيقفل الـ worker بعد كل تيست يقع ويفتح واحد جديد،
 * فمن غير الفحص ده كل وقعة = لوجين جديد ➜ الـ demo بيرفض اللوجين والتستات اللي بعدها تقع من غير سبب.
 * (بنسأل الـ backend نفسه: تغيير الباسوورد مثلًا بيموّت الجلسة ➜ ساعتها بنعمل لوجين جديد)
 */
async function isSessionAlive(file: string): Promise<boolean> {
    if (!fs.existsSync(file)) return false;
    const ctx = await request.newContext({ storageState: file });
    try {
        const session = await (await ctx.get(`${BASE_URL}/api/auth/session`)).json();
        const token = session?.user?.accessToken;
        if (!token) return false;
        const res = await ctx.get(`${API_URL}/customers`, {
            params: { paginate: 1 },
            headers: { Authorization: `Bearer ${token}`, Accept: 'application/json' },
        });
        return res.ok();
    } catch {
        return false;
    } finally {
        await ctx.dispose();
    }
}

export const test = base.extend<Fixtures, { workerStorageState: string }>({

    // كل التستات في الـ worker بتستخدم نفس الـ session
    storageState: ({ workerStorageState }, use) => use(workerStorageState),

    workerStorageState: [async ({ browser }, use, workerInfo) => {
        const file = path.resolve(workerInfo.project.outputDir, `.auth/worker-${workerInfo.parallelIndex}.json`);
        fs.mkdirSync(path.dirname(file), { recursive: true });

        if (await isSessionAlive(file)) {
            await use(file);
            return;
        }

        const page = await browser.newPage({ storageState: undefined });
        const loginPage = new LoginPage(page);
        await loginPage.goto();
        await loginPage.login(testData.validUser.email, testData.validUser.password);
        await loginPage.expectLoggedIn();
        await page.context().storageState({ path: file });
        await page.close();

        await use(file);
    }, { scope: 'worker', timeout: 240_000 }],

    manualList: async ({ page }, use) => openList(new ManualCampaignsListPage(page), use),

    autoList: async ({ page }, use) => openList(new AutoCampaignsListPage(page), use),
});

export { expect };
