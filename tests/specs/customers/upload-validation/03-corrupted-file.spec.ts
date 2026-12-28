import { test, expect } from '../../../fixtures/createForms.fixture';
import { corruptedXlsx } from '../../../utils/testFiles';

// ============================================================
//  رفع العملاء – ملف xlsx تالف ➜ رسالة مفهومة
//  🐞 الرسالة بتعرض لليوزر مسار داخلي على السيرفر (/var/www/...) بدل إن الملف تالف
// ============================================================
test.describe('Customers – Excel Upload Validation', () => {

    test('a corrupted xlsx shows a clear error without server details', { tag: '@bug' }, async ({ uploadDialog }) => {
        test.info().annotations.push({ type: 'bug', description: 'الرسالة بتعرض لليوزر مسار داخلي على السيرفر (/var/www/...) بدل إن الملف تالف' });

        const response = await uploadDialog.submitInvalidFile(corruptedXlsx());

        expect(response.ok(), 'الملف التالف اتقبل').toBe(false);
        await expect(uploadDialog.toastMessage).toBeVisible();
        expect(await uploadDialog.toastMessage.innerText(), 'الرسالة فيها تفاصيل داخلية من السيرفر').not.toMatch(/zip member|\/var\/www|storage\/framework/);
    });
});
