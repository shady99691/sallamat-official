import { test, expect } from '../../../fixtures/wallet.fixture';
import { WalletTransactionsPage } from '../../../pages/WalletTransactionsPage';

// ============================================================
//  المحفظة – "عرض جميع المعاملات" ➜ سجل المعاملات
// ============================================================
test.describe('Wallet – View all transactions', () => {

    test('"عرض جميع المعاملات" opens the transactions log', async ({ wallet, page }) => {
        await wallet.viewAllLink.click();
        await expect(page).toHaveURL(WalletTransactionsPage.URL);
        await expect(new WalletTransactionsPage(page).title).toBeVisible({ timeout: 20000 });
    });
});
