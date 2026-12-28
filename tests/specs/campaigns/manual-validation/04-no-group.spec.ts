import { test, expect } from '../../../fixtures/createForms.fixture';

// ============================================================
//  حملة يدوية – المجموعات من غير اختيار مجموعة
// ============================================================
test.describe('Manual Campaign – Validation', () => {

    test('groups audience without a group is rejected', async ({ manualForm, blockedWrites }) => {
        await manualForm.openAudienceStep(`Auto Campaign ${Date.now()}`, 'المجموعات');
        await manualForm.clickNext();

        await expect(manualForm.page.getByText('يرجى اختيار مجموعة واحدة على الأقل').first()).toBeVisible();
        expect(blockedWrites, 'الفورم اتبعت رغم إن البيانات غلط').toEqual([]);
    });
});
