import { test, expect } from '../../../fixtures/customerGroups.fixture';
import { groupsFrom } from '../../../pages/CustomerGroupsPage';

// ============================================================
//  المجموعات – البحث مش حساس لحالة الحروف (UPPER / lower)
// ============================================================
test.describe('Customer Groups – Search', () => {

    test('search ignores upper / lower case', async ({ groupsList, group }) => {
        for (const keyword of [group.name.toUpperCase(), group.name.toLowerCase()]) {
            const res = await groupsList.search(keyword);
            expect(res.status()).toBe(200);
            expect((await groupsFrom(res)).map((g) => g.name), `Search "${keyword}"`).toEqual([group.name]);
            await expect(groupsList.row(group.name)).toBeVisible({ timeout: 15000 });
        }
    });
});
