import { test, expect } from '../../../fixtures/createForms.fixture';
import { emptyXlsx } from '../../../utils/testFiles';

// ============================================================
//  رفع العملاء – ملف فاضي (0 KB) ➜ 422
// ============================================================
test.describe('Customers – Excel Upload Validation', () => {

    test('an empty (0 KB) xlsx is rejected', async ({ uploadDialog }) => {
        const response = await uploadDialog.submitInvalidFile(emptyXlsx());

        expect(response.status()).toBe(422);
        await expect(uploadDialog.toastMessage).toBeVisible();
        await expect(uploadDialog.uploadDialog).toBeVisible();
    });
});
