import { test, expect } from '../../../fixtures/createForms.fixture';

// ============================================================
//  إنشاء إعلان – محتوى الإعلان فاضي (العنوان / النص / الزر)
// ============================================================
test.describe('Create Ad – Validation', () => {

    test('empty ad content fields show required errors', async ({ adForm, blockedWrites }) => {
        await adForm.goToStep(2);
        await adForm.field('adHeadline-input').fill('');
        await adForm.field('adBody-textarea').fill('');
        await adForm.field('ctaLabel-input').fill('');
        await adForm.nextStepButton.click();

        await adForm.expectInputError(adForm.field('adHeadline-input'), 'عنوان الإعلان مطلوب');
        await adForm.expectInputError(adForm.field('adBody-textarea'), 'النص مطلوب ويجب أن لا يتعدى 100 حرف');
        await adForm.expectInputError(adForm.field('ctaLabel-input'), 'نص زر الإجراء مطلوب');
        expect(blockedWrites, 'الفورم اتبعت رغم إن البيانات غلط').toEqual([]);
    });
});
