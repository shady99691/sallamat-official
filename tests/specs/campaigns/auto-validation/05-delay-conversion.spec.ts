import { test, expect } from '../../../fixtures/createForms.fixture';

// ============================================================
//  حملة تلقائية – ساعات أكبر من 23 / دقايق أكبر من 59 ➜ بتتحول صح (25 ساعة = يوم وساعة)
// ============================================================
test.describe('Auto Campaign – Validation', () => {

    for (const [unit, value, summary] of [
        ['hours', '25', 'بعد يوم واحد و ساعة واحدة من وقوع الحدث'],
        ['minutes', '75', 'بعد ساعة واحدة و 15 دقيقة من وقوع الحدث'],
    ] as const) {
        test(`${value} ${unit} is converted correctly in the delay summary`, async ({ autoForm }) => {
            for (const u of ['days', 'hours', 'minutes'] as const) {
                await autoForm.delayInput(u).fill(u === unit ? value : '0');
            }

            await expect(autoForm.page.getByText(/سيتم إرسال الرسالة بعد/)).toContainText(summary);
        });
    }
});
