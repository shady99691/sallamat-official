import { test, expect } from '../../../fixtures/customerGroups.fixture';
import { uniqueGroupName } from '../../../pages/CustomerGroupsPage';

// ============================================================
//  المجموعات – إنشاء مجموعة: علامة X الحمرا تقفل النافذة من غير ما تعمل مجموعة
// ============================================================
test.describe('Customer Groups – Create', () => {

    test('the X icon closes the dialog without creating a group', async ({ groupsList }) => {
        const name = uniqueGroupName();
        let posted = false;
        groupsList.page.on('request', (r) => {
            if (r.method() === 'POST' && r.url().includes('/api/customer-groups')) posted = true;
        });

        await groupsList.openCreateDialog();
        await groupsList.nameInput.fill(name);
        await groupsList.closeIcon.click();
        await expect(groupsList.createDialog).toBeHidden({ timeout: 10000 });
        expect(posted, 'X should not send POST /api/customer-groups').toBe(false);

        await groupsList.search(name);
        await expect(groupsList.emptyState).toBeVisible({ timeout: 15000 });
    });
});
