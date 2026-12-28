import { test, expect } from '../../../fixtures/createForms.fixture';
import { largeCsv } from '../../../utils/testFiles';

// ============================================================
//  رفع العملاء – ملف أكبر من 5MB ➜ مرفوض بسبب الحجم
//  🐞 حد الـ 5MB المكتوب في النافذة مش متطبق: الملف بيترفع ويتقري عادي
// ============================================================
test.describe('Customers – Excel Upload Validation', () => {

    test('a file above 5 MB is rejected because of its size', { tag: '@bug' }, async ({ uploadDialog }) => {
        test.info().annotations.push({ type: 'bug', description: 'حد الـ 5MB المكتوب في النافذة مش متطبق: الملف بيترفع ويتقري عادي' });

        const response = await uploadDialog.submitInvalidFile(largeCsv(5.5));

        expect(response.ok(), 'الملف الكبير اتقبل').toBe(false);
        await expect(uploadDialog.toastMessage).toBeVisible();
        await expect(uploadDialog.toastMessage, 'الرفض مش بسبب الحجم').toContainText(/حجم|كبير|5\s*(MB|ميجا)|size|kilobytes/i);
    });
});
