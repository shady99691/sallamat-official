import { test, expect } from '../../../fixtures/createForms.fixture';

// ============================================================
//  حملة يدوية – من غير قالب ➜ "يرجى اختيار قالب للحملة"
// ============================================================
test.describe('Manual Campaign – Validation', () => {

    test('next without a template is blocked', async ({ manualForm, blockedWrites }) => {
        await manualForm.openAudienceStep(`Auto Campaign ${Date.now()}`);
        await manualForm.clickNext();
        await expect(manualForm.templatePreviewButtons.first()).toBeVisible({ timeout: 20000 });
        await manualForm.clickNext();

        await expect(manualForm.page.getByText('يرجى اختيار قالب للحملة').first()).toBeVisible();
        expect(blockedWrites, 'الفورم اتبعت رغم إن البيانات غلط').toEqual([]);
    });
});
