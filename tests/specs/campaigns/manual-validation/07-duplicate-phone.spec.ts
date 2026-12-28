import { test, expect } from '../../../fixtures/createForms.fixture';

// ============================================================
//  حملة يدوية – نفس الرقم مرتين ➜ "الرقم مضاف مسبقاً"
// ============================================================
test.describe('Manual Campaign – Validation', () => {

    test('the same number cannot be added twice', async ({ manualForm, blockedWrites }) => {
        await manualForm.openAudienceStep(`Auto Campaign ${Date.now()}`, 'أرقام محددة');
        for (let i = 0; i < 2; i++) {
            await manualForm.phoneInput.fill('+966501234567');
            await manualForm.addPhoneButton.click();
            if (i === 0) await expect(manualForm.page.getByText('+966501234567', { exact: true })).toBeVisible();
        }

        await expect(manualForm.page.getByText('الرقم مضاف مسبقاً').first()).toBeVisible();
        await expect(manualForm.page.getByText('+966501234567', { exact: true })).toHaveCount(1);
        expect(blockedWrites, 'الفورم اتبعت رغم إن البيانات غلط').toEqual([]);
    });
});
