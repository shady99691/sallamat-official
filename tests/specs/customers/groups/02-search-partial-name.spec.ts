import { test, expect } from '../../../fixtures/customerGroups.fixture';
import { groupsFrom } from '../../../pages/CustomerGroupsPage';

// ============================================================
//  المجموعات – البحث بجزء من الاسم (أي مجموعة اسمها فيه النص تظهر)
// ============================================================
test.describe('Customer Groups – Search', () => {

    test('search by part of a group name shows every group that contains it', async ({ groupsList, group }) => {
        // AutoGroup_1795702672730 ➜ بنبحث بالأرقام بس
        const keyword = group.name.split('_').pop()!;

        const res = await groupsList.search(keyword);
        expect(res.status()).toBe(200);

        const groups = await groupsFrom(res);
        expect(groups.map((g) => g.name)).toContain(group.name);
        for (const g of groups) {
            expect(g.name.toLowerCase(), `Group #${g.id} does not match "${keyword}"`).toContain(keyword.toLowerCase());
        }

        await expect.poll(() => groupsList.getRowsCount()).toBe(groups.length);
        for (const name of await groupsList.getNames()) {
            expect(name.toLowerCase()).toContain(keyword.toLowerCase());
        }
        await groupsList.printTable(`Search "${keyword}"`);
    });
});
