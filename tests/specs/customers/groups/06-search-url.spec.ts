import { test, expect } from '../../../fixtures/customerGroups.fixture';
import { CustomerGroupsPage } from '../../../pages/CustomerGroupsPage';

// ============================================================
//  المجموعات – نص البحث بيتحفظ في الـ URL (?name=<text>)
// ============================================================
test.describe('Customer Groups – Search', () => {

    test('search text is kept in the page URL', async ({ groupsList, group }) => {
        await groupsList.search(group.name);
        await expect.poll(() => CustomerGroupsPage.decodeUrl(groupsList.page.url())).toContain(`name=${group.name}`);
        await expect(groupsList.searchInput).toHaveValue(group.name);
    });
});
