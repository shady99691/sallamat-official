import { test, expect } from '../../../fixtures/createForms.fixture';

// ============================================================
//  إنشاء قالب – زر من غير نص ➜ مرفوض
// ============================================================
test.describe('Create Template – Validation', () => {

    test('a button without text is rejected', async ({ templateForm, blockedWrites }) => {
        await templateForm.fillTemplateName(`Auto Template ${Date.now()}`);
        await templateForm.fillMessageBody('Automated template content');
        await templateForm.addButton();
        await templateForm.buttonValueInput.fill('https://example.com');
        await templateForm.submitTemplate();

        await expect(templateForm.buttonTextInput).toHaveAttribute('aria-invalid', 'true');
        await expect(templateForm.visibleErrors.first()).toBeVisible();
        expect(blockedWrites, 'الفورم اتبعت رغم إن البيانات غلط').toEqual([]);
    });
});
