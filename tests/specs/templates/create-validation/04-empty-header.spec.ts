import { test, expect } from '../../../fixtures/createForms.fixture';

// ============================================================
//  إنشاء قالب – Header نص وفاضي ➜ رسالة مفهومة
//  🐞 بيظهر خطأ برمجي "Cannot read properties of undefined (reading toLowerCase)" بدل رسالة إن الحقل مطلوب
// ============================================================
test.describe('Create Template – Validation', () => {

    test('text header left empty shows a clear error', { tag: '@bug' }, async ({ templateForm, blockedWrites }) => {
        test.info().annotations.push({ type: 'bug', description: 'بيظهر خطأ برمجي "Cannot read properties of undefined (reading toLowerCase)" بدل رسالة إن الحقل مطلوب' });

        await templateForm.fillTemplateName(`Auto Template ${Date.now()}`);
        await templateForm.fillMessageBody('Automated template content');
        await templateForm.activateToggle();
        await templateForm.selectAttachmentType('none');
        await expect(templateForm.headerTextInput).toHaveValue('');
        await templateForm.submitTemplate();

        await expect(templateForm.visibleErrors.first(), 'مفيش أي رسالة خطأ ظهرت').toBeVisible();
        expect(blockedWrites, 'الفورم اتبعت رغم إن البيانات غلط').toEqual([]);
        const errors = (await templateForm.visibleErrors.allInnerTexts()).join(' | ');
        expect(errors, 'اليوزر شايف خطأ برمجي بدل رسالة مفهومة').not.toMatch(/Cannot read properties|undefined/);
    });
});
