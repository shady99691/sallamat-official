import { test, expect } from '../../../fixtures/customerGroups.fixture';
import { groupsFrom } from '../../../pages/CustomerGroupsPage';

// ============================================================
//  المجموعات – البحث باسم مش موجود ➜ "لا توجد بيانات"
// ============================================================
test.describe('Customer Groups – Search', () => {

    test('search by a name that does not exist shows the empty state', async ({ groupsList }) => {
        const res = await groupsList.search(`no_such_group_${Date.now()}`);
        expect(res.status()).toBe(200);
        expect(await groupsFrom(res)).toHaveLength(0);

        await expect(groupsList.emptyState).toBeVisible({ timeout: 15000 });
        await expect(groupsList.dataRows).toHaveCount(0);
    });
});
