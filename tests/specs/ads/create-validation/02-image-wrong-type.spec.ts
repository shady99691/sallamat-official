import { test, expect } from '../../../fixtures/createForms.fixture';
import { textFile } from '../../../utils/testFiles';

// ============================================================
//  إنشاء إعلان – ملف txt مكان الصورة ➜ مش بيتقبل
//  🐞 ملف txt بيتقبل كصورة إعلان والفورم بتعدّي للخطوة اللي بعدها بصورة مكسورة
// ============================================================
test.describe('Create Ad – Validation', () => {

    test('a non-image file is not accepted as the ad image', { tag: '@bug' }, async ({ adForm, blockedWrites }) => {
        test.info().annotations.push({ type: 'bug', description: 'ملف txt بيتقبل كصورة إعلان والفورم بتعدّي للخطوة اللي بعدها بصورة مكسورة' });

        await adForm.field('adImageUrl-file').setInputFiles(textFile());
        await adForm.nextStepButton.click();

        await expect(adForm.page.getByText(/صورة الإعلان مطلوبة|نوع الملف|صيغة/).first(), 'الملف الغلط اتقبل كصورة').toBeVisible();
        await expect(adForm.field('adHeadline-input')).toBeHidden();
        expect(blockedWrites, 'الفورم اتبعت رغم إن البيانات غلط').toEqual([]);
    });
});
