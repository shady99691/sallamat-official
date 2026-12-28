import { test, expect } from '../../../fixtures/createForms.fixture';

// ============================================================
//  إنشاء قالب – نص الرسالة فاضي ➜ "يرجى إدخال نص الرسالة"
// ============================================================
test.describe('Create Template – Validation', () => {

    test('empty message body shows a required error', async ({ templateForm, blockedWrites }) => {
        await templateForm.fillTemplateName(`Auto Template ${Date.now()}`);
        await templateForm.submitTemplate();

        await templateForm.expectInputError(templateForm.messageBodyTextarea, 'يرجى إدخال نص الرسالة');
        expect(blockedWrites, 'الفورم اتبعت رغم إن البيانات غلط').toEqual([]);
    });
});
