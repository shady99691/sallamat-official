import { test, expect } from '../../../fixtures/createForms.fixture';

// ============================================================
//  إنشاء قالب – الاسم والرسالة مسافات بس ➜ مرفوضين
// ============================================================
test.describe('Create Template – Validation', () => {

    test('name and body with only spaces are rejected', async ({ templateForm, blockedWrites }) => {
        await templateForm.fillTemplateName('   ');
        await templateForm.fillMessageBody('   ');
        await templateForm.submitTemplate();

        await templateForm.expectInputError(templateForm.templateNameInput, 'يرجى إدخال اسم القالب');
        await templateForm.expectInputError(templateForm.messageBodyTextarea, 'يرجى إدخال نص الرسالة');
        expect(blockedWrites, 'الفورم اتبعت رغم إن البيانات غلط').toEqual([]);
    });
});
