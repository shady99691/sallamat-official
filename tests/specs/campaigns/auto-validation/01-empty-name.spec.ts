import { test, expect } from '../../../fixtures/createForms.fixture';

// ============================================================
//  حملة تلقائية – الاسم فاضي ➜ "اسم الحملة مطلوب"
// ============================================================
test.describe('Auto Campaign – Validation', () => {

    test('empty campaign name is rejected', async ({ autoForm, blockedWrites }) => {
        await autoForm.clickNext();

        await autoForm.expectInputError(autoForm.nameInput, 'اسم الحملة مطلوب ولا يمكن أن يكون فارغًا');
        expect(blockedWrites, 'الفورم اتبعت رغم إن البيانات غلط').toEqual([]);
    });
});
