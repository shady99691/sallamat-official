import { test, expect } from '../../../fixtures/createForms.fixture';

// ============================================================
//  إنشاء إعلان – ظهور الإعلان فاضي (الثواني / عدد مرات الغلق)
// ============================================================
test.describe('Create Ad – Validation', () => {

    test('empty appearance fields show required errors', async ({ adForm, blockedWrites }) => {
        await adForm.goToStep(4);
        await adForm.field('triggerSeconds-input').fill('');
        await adForm.field('stopAfterClose-input').fill('');
        await adForm.nextStepButton.click();

        await adForm.expectInputError(adForm.field('triggerSeconds-input'), 'عدد الثواني مطلوب');
        await adForm.expectInputError(adForm.field('stopAfterClose-input'), 'عدد مرات ظهور الاعلان مطلوب');
        expect(blockedWrites, 'الفورم اتبعت رغم إن البيانات غلط').toEqual([]);
    });
});
