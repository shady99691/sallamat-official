import { test, expect, walletUser } from '../../../fixtures/wallet.fixture';

// ============================================================
//  حملة يدوية – نافذة "رصيد غير كافٍ" ➜ إلغاء
//  🧪 الرصيد صفر محاكاة
//  المتوقع (UC-3): النافذة تتقفل وترجع للفورم من غير فقد أي بيانات
// ============================================================
test.describe('Wallet Manual Campaign – Insufficient balance', () => {

    test('cancel keeps the campaign form data', async ({ campaigns, page }) => {
        const blocked = await campaigns.blockRealCampaignSend();
        await campaigns.simulateBalance('0.00');
        const name = `Wallet Zero Cancel ${Date.now()}`;
        await campaigns.manualToReview({ name, templateName: walletUser.templateName, phone: walletUser.recipientPhone });

        await campaigns.openStartDialog('manual');
        await expect(campaigns.insufficientDialog).toBeVisible({ timeout: 15000 });
        await campaigns.insufficientCancelButton.click();

        await expect(campaigns.insufficientDialog).toBeHidden({ timeout: 10000 });
        await expect(campaigns.reviewStepTitle).toBeVisible();
        await expect(page.getByText(name, { exact: true })).toBeVisible();
        await expect(page.getByText(walletUser.templateName, { exact: true }).first()).toBeVisible();
        expect(blocked).toHaveLength(0);
    });
});
