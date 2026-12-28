import { test, expect } from '../../../fixtures/createForms.fixture';

// ============================================================
//  إنشاء قالب – زر رابط بقيمة فاضية / مش رابط ➜ رسالة خطأ
//  🐞 الضغط على "إرسال للمراجعة" مبيعملش حاجة ومفيش أي رسالة خطأ على قيمة الزر
// ============================================================
test.describe('Create Template – Validation', () => {

    for (const [name, value] of [['an empty URL', ''], ['an invalid URL', 'not a url']]) {
        test(`link button with ${name} shows an error`, { tag: '@bug' }, async ({ templateForm, blockedWrites }) => {
            test.info().annotations.push({ type: 'bug', description: 'الضغط على "إرسال للمراجعة" مبيعملش حاجة ومفيش أي رسالة خطأ على قيمة الزر' });

            await templateForm.fillTemplateName(`Auto Template ${Date.now()}`);
            await templateForm.fillMessageBody('Automated template content');
            await templateForm.addButton();
            await templateForm.buttonTextInput.fill('زر');
            await templateForm.buttonValueInput.fill(value);
            await templateForm.submitTemplate();

            await expect(templateForm.visibleErrors.first(), 'الفورم متبعتش ومفيش أي رسالة توضح السبب').toBeVisible();
            expect(blockedWrites, 'الفورم اتبعت رغم إن البيانات غلط').toEqual([]);
        });
    }
});
