import { test, expect } from '../../../fixtures/createForms.fixture';

// ============================================================
//  حملة تلقائية – الفترة الزمنية سالبة (أيام / ساعات / دقايق)
// ============================================================
test.describe('Auto Campaign – Validation', () => {

    for (const [unit, label] of [['days', 'الأيام'], ['hours', 'الساعات'], ['minutes', 'الدقائق']] as const) {
        test(`negative delay in ${unit} is rejected`, async ({ autoForm, blockedWrites }) => {
            await autoForm.fillName(`Auto Campaign ${Date.now()}`);
            await autoForm.delayInput(unit).fill('-1');
            await autoForm.clickNext();

            await autoForm.expectInputError(autoForm.delayInput(unit), `قيمة ${label} يجب أن تكون رقماً صحيحاً غير سالب`);
            expect(blockedWrites, 'الفورم اتبعت رغم إن البيانات غلط').toEqual([]);
        });
    }
});
