import { test as base, expect } from './campaignsList.fixture';
import { CustomerGroupsPage, uniqueGroupName } from '../pages/CustomerGroupsPage';

/**
 * Fixture لتستات تاب "المجموعات" في صفحة العملاء (البحث + إنشاء مجموعة):
 * - نفس الـ session المشتركة (login مرة واحدة لكل worker)
 * - بيفتح صفحة العملاء ➜ تاب المجموعات
 * - طباعة API المجموعات في التيرمنال (Payload / Response) – نتيجة أكشن التيست بس، مش تحميل الصفحة
 * - بعد التيست: أي مجموعة التيست عملها بتتحذف أوتوماتيك (الداتا ترجع زي ما كانت)،
 *   وبعدها page.pause إلا لو CI أو NO_PAUSE=1
 *
 * الاستخدام:
 *   test('...', async ({ groupsList }) => { ... })          // التاب مفتوح
 *   test('...', async ({ groupsList, group }) => { ... })   // + مجموعة جديدة باسم فريد للتيست
 */
type Fixtures = {
    groupsList: CustomerGroupsPage;
    group: { name: string };
};

export const test = base.extend<Fixtures>({

    groupsList: async ({ page }, use, testInfo) => {
        testInfo.setTimeout(process.env.CI || process.env.NO_PAUSE === '1' ? 180_000 : 0);
        const groups = new CustomerGroupsPage(page);
        await groups.open();
        groups.enableApiLogging({ urlFilter: /\/api\/customer-groups/, newOnly: false });

        await use(groups);

        // تنضيف: نحذف كل مجموعة التيست عملها
        for (const name of [...groups.createdGroups]) {
            try {
                if (await groups.createDialog.isVisible()) await page.keyboard.press('Escape');
                await groups.deleteGroup(name);
            } catch (e) {
                console.log(`⚠️  Cleanup: couldn't delete group "${name}" – ${(e as Error).message.split('\n')[0]}`);
            }
        }

        if (!process.env.CI && process.env.NO_PAUSE !== '1') {
            await page.pause();
        }
    },

    /** مجموعة جديدة باسم فريد (من غير مسافات) – بتتعمل من النافذة وبتتحذف بعد التيست */
    group: async ({ groupsList }, use) => {
        const name = uniqueGroupName();
        const res = await groupsList.createGroup(name);
        expect(res.status(), `Couldn't create test group "${name}"`).toBe(200);
        await expect(groupsList.createDialog).toBeHidden({ timeout: 10000 });
        await use({ name });
    },
});

export { expect };
