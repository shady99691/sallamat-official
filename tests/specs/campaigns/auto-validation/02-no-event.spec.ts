import { test, expect } from '../../../fixtures/createForms.fixture';

// ============================================================
//  حملة تلقائية – من غير حدث ➜ "يجب اختيار الحدث"
// ============================================================
test.describe('Auto Campaign – Validation', () => {

    test('next without an event is blocked', async ({ autoForm, blockedWrites }) => {
        await autoForm.fillName(`Auto Campaign ${Date.now()}`);
        await autoForm.clickNext();

        await expect(autoForm.page.getByText('يجب اختيار الحدث').first()).toBeVisible();
        expect(blockedWrites, 'الفورم اتبعت رغم إن البيانات غلط').toEqual([]);
    });
});
