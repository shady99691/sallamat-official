import { test, expect } from '../../../fixtures/customerGroups.fixture';
import { groupsFrom } from '../../../pages/CustomerGroupsPage';

// ============================================================
//  المجموعات – البحث بنص فيه مسافة
//  البحث باسم فيه مسافات ("Auto Group …") ➜ المجموعة بتظهر هي بس
// ============================================================
test.describe('Customer Groups – Search', () => {

    test('search by a group name that contains a space finds the group', async ({ groupsList }) => {
        const name = `Auto Group ${Date.now()}`;
        expect((await groupsList.createGroup(name)).status()).toBe(200);
        await expect(groupsList.createDialog).toBeHidden({ timeout: 10000 });

        const res = await groupsList.search(name);
        expect(res.status()).toBe(200);
        expect((await groupsFrom(res)).map((g) => g.name)).toEqual([name]);
        await expect(groupsList.row(name)).toBeVisible({ timeout: 15000 });
    });
});
