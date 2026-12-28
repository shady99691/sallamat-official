import { test, expect } from '../../../fixtures/createForms.fixture';

// ============================================================
//  حملة يدوية – رقم هاتف غلط (ناقص / حروف / طويل) ➜ "يرجى إدخال رقم هاتف صحيح"
// ============================================================
test.describe('Manual Campaign – Validation', () => {

    for (const phone of ['123', 'abc', '+96650000000000000000']) {
        test(`invalid phone "${phone}" is not added`, async ({ manualForm, blockedWrites }) => {
            await manualForm.openAudienceStep(`Auto Campaign ${Date.now()}`, 'أرقام محددة');
            await manualForm.phoneInput.fill(phone);
            await manualForm.addPhoneButton.click();

            await expect(manualForm.page.getByText('يرجى إدخال رقم هاتف صحيح').first()).toBeVisible();
            expect(blockedWrites, 'الفورم اتبعت رغم إن البيانات غلط').toEqual([]);
        });
    }
});
