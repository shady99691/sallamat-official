import { test, expect } from '../../../fixtures/createForms.fixture';

// ============================================================
//  رفع العملاء – من غير ملف ➜ زرار تأكيد مقفول
// ============================================================
test.describe('Customers – Excel Upload Validation', () => {

    test('confirm is disabled until a file is selected', async ({ uploadDialog }) => {
        await expect(uploadDialog.confirmButton).toBeDisabled();
    });
});
