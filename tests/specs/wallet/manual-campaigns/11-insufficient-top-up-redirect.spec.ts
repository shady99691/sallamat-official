import { test, expect, walletUser } from '../../../fixtures/wallet.fixture';
import { WalletTopUpPage } from '../../../pages/WalletTopUpPage';

// ============================================================
//  حملة يدوية – نافذة "رصيد غير كافٍ" ➜ شحن المحفظة
//  🧪 الرصيد صفر محاكاة
//  المتوقع (UC-3 A1/A2): انتقال لصفحة شحن المحفظة، ومفيش حملة اتعملت
// ============================================================
test.describe('Wallet Manual Campaign – Insufficient balance', () => {

    test('"شحن المحفظة" from the dialog opens the top-up page', async ({ campaigns, page }) => {
        const blocked = await campaigns.blockRealCampaignSend();
        await campaigns.simulateBalance('0.00');
        await campaigns.manualToReview({ name: `Wallet Zero TopUp ${Date.now()}`, templateName: walletUser.templateName, phone: walletUser.recipientPhone });

        await campaigns.openStartDialog('manual');
        await expect(campaigns.insufficientDialog).toBeVisible({ timeout: 15000 });
        await campaigns.insufficientTopUpButton.click();

        await expect(page).toHaveURL(new RegExp(WalletTopUpPage.URL.replace(/[.?]/g, '\\$&')), { timeout: 15000 });
        await expect(new WalletTopUpPage(page).amountInput).toBeVisible({ timeout: 15000 });
        expect(blocked).toHaveLength(0);
    });
});
