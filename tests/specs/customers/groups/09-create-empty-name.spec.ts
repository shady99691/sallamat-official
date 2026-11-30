import { test, expect } from '../../../fixtures/customerGroups.fixture';

// ============================================================
//  المجموعات – إنشاء مجموعة: زرار حفظ مقفول لو الاسم فاضي أو مسافات بس
// ============================================================
test.describe('Customer Groups – Create', () => {

    test('save is disabled when the group name is empty or only spaces', async ({ groupsList }) => {
        await groupsList.openCreateDialog();
        await expect(groupsList.nameInput).toHaveValue('');
        await expect(groupsList.saveButton).toBeDisabled();

        await groupsList.nameInput.fill('   ');
        await expect(groupsList.saveButton).toBeDisabled();

        // أول ما نكتب اسم بيتفتح
        await groupsList.nameInput.fill('x');
        await expect(groupsList.saveButton).toBeEnabled();

        await groupsList.cancelButton.click();
        await expect(groupsList.createDialog).toBeHidden();
    });
});
