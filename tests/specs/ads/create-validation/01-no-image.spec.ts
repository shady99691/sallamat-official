import { test, expect } from '../../../fixtures/createForms.fixture';

// ============================================================
//  إنشاء إعلان – من غير صورة ➜ "صورة الإعلان مطلوبة"
// ============================================================
test.describe('Create Ad – Validation', () => {

    test('next step without an ad image is blocked', async ({ adForm, blockedWrites }) => {
        await adForm.nextStepButton.click();

        await expect(adForm.page.getByText('صورة الإعلان مطلوبة').first()).toBeVisible();
        await expect(adForm.field('adHeadline-input')).toBeHidden();
        expect(blockedWrites, 'الفورم اتبعت رغم إن البيانات غلط').toEqual([]);
    });
});
