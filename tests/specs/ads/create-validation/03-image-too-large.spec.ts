import { test, expect } from '../../../fixtures/createForms.fixture';
import { largeImage } from '../../../utils/testFiles';

// ============================================================
//  إنشاء إعلان – صورة أكبر من 2 ميجا ➜ رسالة الحجم
// ============================================================
test.describe('Create Ad – Validation', () => {

    test('an ad image above 2 MB is rejected', async ({ adForm, blockedWrites }) => {
        await adForm.field('adImageUrl-file').setInputFiles(largeImage(3));

        await expect(adForm.page.getByText('حجم الصورة يجب ألا يتجاوز 2 ميجابايت').first()).toBeVisible();
        expect(blockedWrites, 'الفورم اتبعت رغم إن البيانات غلط').toEqual([]);
    });
});
