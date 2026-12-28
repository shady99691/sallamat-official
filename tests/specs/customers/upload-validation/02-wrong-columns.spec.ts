import { test, expect } from '../../../fixtures/createForms.fixture';
import { wrongColumnsCsv, wrongColumnsTxt } from '../../../utils/testFiles';

// ============================================================
//  رفع العملاء – ملف من غير أعمدة القالب (csv / txt) ➜ "رؤوس الأعمدة الناقصة"
// ============================================================
test.describe('Customers – Excel Upload Validation', () => {

    for (const file of [wrongColumnsCsv(), wrongColumnsTxt()]) {
        test(`${file.name} without the template columns is rejected`, async ({ uploadDialog }) => {
            const response = await uploadDialog.submitInvalidFile(file);

            expect(response.status()).toBe(400);
            await expect(uploadDialog.toastMessage).toContainText('رؤوس الأعمدة الناقصة');
            await expect(uploadDialog.uploadDialog).toBeVisible();
        });
    }
});
