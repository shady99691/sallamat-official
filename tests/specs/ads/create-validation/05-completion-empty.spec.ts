import { test, expect } from '../../../fixtures/createForms.fixture';

// ============================================================
//  إنشاء إعلان – صفحة الإتمام فاضية (العنوان / النص / كود الخصم)
// ============================================================
test.describe('Create Ad – Validation', () => {

    test('empty completion page fields show required errors', async ({ adForm, blockedWrites }) => {
        await adForm.goToStep(3);
        await adForm.field('completionTitle-input').fill('');
        await adForm.field('completionBody-textarea').fill('');
        await adForm.field('discountCodeValue-input').fill('');
        await adForm.nextStepButton.click();

        await adForm.expectInputError(adForm.field('completionTitle-input'), 'عنوان صفحة الإتمام مطلوب ويجب أن لا يتعدى 100 حرف');
        await adForm.expectInputError(adForm.field('completionBody-textarea'), 'نص صفحة الإتمام مطلوب ويجب أن لا يتعدى 200 حرف');
        await adForm.expectInputError(adForm.field('discountCodeValue-input'), 'رمز الخصم مطلوب');
        expect(blockedWrites, 'الفورم اتبعت رغم إن البيانات غلط').toEqual([]);
    });
});
