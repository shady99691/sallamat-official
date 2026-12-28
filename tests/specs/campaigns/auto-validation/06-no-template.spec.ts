import { test, expect } from '../../../fixtures/createForms.fixture';

// ============================================================
//  حملة تلقائية – من غير قالب ➜ "يجب اختيار قالب"
// ============================================================
test.describe('Auto Campaign – Validation', () => {

    test('next without a template is blocked', async ({ autoForm, blockedWrites }) => {
        await autoForm.fillName(`Auto Campaign ${Date.now()}`);
        await autoForm.selectOption();
        await autoForm.clickNext();
        await autoForm.getVisibleTemplateNames();
        await autoForm.clickNext();

        await expect(autoForm.page.getByText('يجب اختيار قالب', { exact: true }).first()).toBeVisible();
        expect(blockedWrites, 'الفورم اتبعت رغم إن البيانات غلط').toEqual([]);
    });
});
