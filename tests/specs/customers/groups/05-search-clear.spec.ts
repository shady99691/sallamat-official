import { test, expect } from '../../../fixtures/customerGroups.fixture';

// ============================================================
//  المجموعات – مسح البحث يرجّع كل المجموعات
// ============================================================
test.describe('Customer Groups – Search', () => {

    test('clearing the search shows all groups again', async ({ groupsList }) => {
        const before = await groupsList.getNames();
        expect(before.length, 'Account has no groups').toBeGreaterThan(0);

        await groupsList.search(`no_such_group_${Date.now()}`);
        await expect(groupsList.emptyState).toBeVisible({ timeout: 15000 });

        await groupsList.clearSearch();
        await expect.poll(() => groupsList.getRowsCount()).toBeGreaterThan(0);
        await expect.poll(async () => (await groupsList.getNames()).slice(0, 5)).toEqual(before.slice(0, 5));
    });
});
