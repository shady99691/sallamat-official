import { test, expect } from '../../../fixtures/createForms.fixture';

// ============================================================
//  حملة يدوية – الاسم فاضي / مسافات ➜ "يرجى إدخال اسم الحملة"
// ============================================================
test.describe('Manual Campaign – Validation', () => {

    for (const [label, value] of [['empty', ''], ['spaces-only', '   ']]) {
        test(`${label} campaign name is rejected`, async ({ manualForm, blockedWrites }) => {
            await manualForm.fillCampaignName(value);
            await manualForm.clickNext();

            await manualForm.expectInputError(manualForm.campaignNameInput, 'يرجى إدخال اسم الحملة');
            expect(blockedWrites, 'الفورم اتبعت رغم إن البيانات غلط').toEqual([]);
        });
    }
});
