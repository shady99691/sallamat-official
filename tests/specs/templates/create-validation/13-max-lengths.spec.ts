import { test, expect } from '../../../fixtures/createForms.fixture';

// ============================================================
//  إنشاء قالب – أقصى عدد حروف (Header 60 / الرسالة 1024 / التذييل 60)
// ============================================================
test.describe('Create Template – Validation', () => {

    test('body stops at 1024, header and footer at 60 characters', async ({ templateForm }) => {
        await templateForm.activateToggle();
        await templateForm.selectAttachmentType('none');
        await templateForm.headerTextInput.fill('h'.repeat(80));
        await templateForm.messageBodyTextarea.fill('b'.repeat(1100));
        await templateForm.footerTextInput.fill('f'.repeat(80));

        await expect(templateForm.headerTextInput).toHaveValue('h'.repeat(60));
        await expect(templateForm.messageBodyTextarea).toHaveValue('b'.repeat(1024));
        await expect(templateForm.footerTextInput).toHaveValue('f'.repeat(60));
    });
});
