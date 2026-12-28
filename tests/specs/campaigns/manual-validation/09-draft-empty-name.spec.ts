import { test, expect } from '../../../fixtures/createForms.fixture';

// ============================================================
//  حملة يدوية – حفظ كمسودة من غير اسم
// ============================================================
test.describe('Manual Campaign – Validation', () => {

    test('saving a draft without a name is rejected', async ({ manualForm, blockedWrites }) => {
        await manualForm.saveDraftButton.click();

        await manualForm.expectInputError(manualForm.campaignNameInput, 'يرجى إدخال اسم الحملة');
        expect(blockedWrites, 'الفورم اتبعت رغم إن البيانات غلط').toEqual([]);
    });
});
