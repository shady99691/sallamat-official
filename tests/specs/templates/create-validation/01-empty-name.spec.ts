import { test, expect } from '../../../fixtures/createForms.fixture';

// ============================================================
//  إنشاء قالب – الاسم فاضي ➜ "يرجى إدخال اسم القالب"
// ============================================================
test.describe('Create Template – Validation', () => {

    test('empty name shows a required error', async ({ templateForm, blockedWrites }) => {
        await templateForm.fillMessageBody('Automated template content');
        await templateForm.submitTemplate();

        await templateForm.expectInputError(templateForm.templateNameInput, 'يرجى إدخال اسم القالب');
        expect(blockedWrites, 'الفورم اتبعت رغم إن البيانات غلط').toEqual([]);
    });
});
