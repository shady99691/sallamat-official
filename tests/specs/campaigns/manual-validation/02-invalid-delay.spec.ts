import { test, expect } from '../../../fixtures/createForms.fixture';

// ============================================================
//  حملة يدوية – الفاصل بين الرسائل غلط (فاضي / 0 / سالب / كسر / 61)
// ============================================================
test.describe('Manual Campaign – Validation', () => {

    for (const value of ['', '0', '-1', '1.5', '61']) {
        test(`delay "${value}" is rejected`, async ({ manualForm, blockedWrites }) => {
            await manualForm.fillCampaignName(`Auto Campaign ${Date.now()}`);
            await manualForm.delayInput.fill(value);
            await manualForm.clickNext();

            await manualForm.expectInputError(manualForm.delayInput, 'يجب أن يكون الفاصل بين 1 و 60 ثانية');
            expect(blockedWrites, 'الفورم اتبعت رغم إن البيانات غلط').toEqual([]);
        });
    }
});
