import { test, expect } from '../../../fixtures/createForms.fixture';

// ============================================================
//  إنشاء قالب – متغير مع كلام قليل ➜ "عدد المتغيرات كبير مقارنة بطول الرسالة"
// ============================================================
test.describe('Create Template – Validation', () => {

    test('a message with a variable and too few words is rejected', async ({ templateForm, blockedWrites }) => {
        await templateForm.fillTemplateName(`Auto Template ${Date.now()}`);
        await templateForm.fillMessageBody('hi {{ الاسم }}');
        await templateForm.submitTemplate();

        await templateForm.expectInputError(templateForm.messageBodyTextarea, /عدد المتغيرات كبير مقارنة بطول الرسالة/);
        expect(blockedWrites, 'الفورم اتبعت رغم إن البيانات غلط').toEqual([]);
    });
});
