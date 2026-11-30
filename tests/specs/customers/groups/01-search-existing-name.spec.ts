import { test, expect } from '../../../fixtures/customerGroups.fixture';
import { groupsFrom } from '../../../pages/CustomerGroupsPage';

// ============================================================
//  المجموعات – البحث باسم مجموعة موجودة
//  الـ API: GET /api/customer-groups?...&filter[name]=<text>
// ============================================================
test.describe('Customer Groups – Search', () => {

    test('search by an existing group name shows only that group', async ({ groupsList, group }) => {
        const res = await groupsList.search(group.name);
        expect(res.status()).toBe(200);

        const groups = await groupsFrom(res);
        expect(groups.map((g) => g.name)).toEqual([group.name]);

        await expect(groupsList.dataRows).toHaveCount(1, { timeout: 15000 });
        await expect(groupsList.row(group.name)).toBeVisible();
        await groupsList.printTable(`Search "${group.name}"`);
    });
});
