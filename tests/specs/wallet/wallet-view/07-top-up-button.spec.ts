import { test, expect } from '../../../fixtures/wallet.fixture';
import { WalletTopUpPage } from '../../../pages/WalletTopUpPage';

// ============================================================
//  المحفظة – زرار "شحن المحفظة" ➜ صفحة الشحن (مبلغ الشحن + ملخص الشحن)
// ============================================================
test.describe('Wallet – Top-up button', () => {

    test('"شحن المحفظة" opens the top-up page', async ({ wallet, page }) => {
        await wallet.topUpButton.click();
        await expect(page).toHaveURL(WalletTopUpPage.URL);

        const topUp = new WalletTopUpPage(page);
        await expect(topUp.amountInput).toBeVisible({ timeout: 20000 });
        await expect(topUp.amountInput).toHaveValue('');
        await expect(topUp.continueButton).toBeDisabled();
        await expect(page.getByText('ملخص الشحن')).toBeVisible();
    });
});
