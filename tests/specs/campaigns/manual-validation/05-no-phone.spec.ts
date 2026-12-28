import { test, expect } from '../../../fixtures/createForms.fixture';

// ============================================================
//  حملة يدوية – أرقام محددة من غير رقم
// ============================================================
test.describe('Manual Campaign – Validation', () => {

    test('specific numbers audience without a number is rejected', async ({ manualForm, blockedWrites }) => {
        await manualForm.openAudienceStep(`Auto Campaign ${Date.now()}`, 'أرقام محددة');
        await manualForm.clickNext();

        await expect(manualForm.page.getByText('يرجى إضافة رقم هاتف واحد على الأقل').first()).toBeVisible();
        expect(blockedWrites, 'الفورم اتبعت رغم إن البيانات غلط').toEqual([]);
    });
});
