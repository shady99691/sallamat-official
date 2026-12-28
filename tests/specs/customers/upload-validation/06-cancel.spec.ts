import { test, expect } from '../../../fixtures/createForms.fixture';
import { wrongColumnsCsv } from '../../../utils/testFiles';

// ============================================================
//  رفع العملاء – إلغاء بعد اختيار ملف ➜ مفيش رفع
// ============================================================
test.describe('Customers – Excel Upload Validation', () => {

    test('cancel closes the dialog without uploading', async ({ uploadDialog, page }) => {
        let uploaded = false;
        page.on('request', (r) => { if (r.url().includes('/api/import-customers')) uploaded = true; });

        await uploadDialog.fileInput.setInputFiles(wrongColumnsCsv());
        await expect(uploadDialog.confirmButton).toBeEnabled();
        await uploadDialog.cancelButton.click();

        await expect(uploadDialog.uploadDialog).toBeHidden();
        expect(uploaded, 'الملف اترفع رغم الإلغاء').toBe(false);
    });
});
