import { test, expect } from '../../../fixtures/wallet.fixture';
import { WalletPage } from '../../../pages/WalletPage';
import { WALLET_BASE_URL } from '../../../utils/env';

// ============================================================
//  المحفظة – رصيد المحفظة في الهيدر
//  المتوقع: نفس الرصيد المتاح، والضغط عليه بيفتح صفحة المحفظة
// ============================================================
test.describe('Wallet – Header balance', () => {

    test('header balance equals the available balance and opens the wallet page', async ({ wallet, page }) => {
        await expect(wallet.headerBalanceLink).toBeVisible();
        expect(await wallet.getHeaderBalance()).toBe(await wallet.getCardAmount('الرصيد المتاح'));

        // من صفحة تانية ➜ الضغط على الرصيد يرجّعنا للمحفظة
        await page.goto(`${WALLET_BASE_URL}/customers`, { waitUntil: 'domcontentloaded' });
        await wallet.headerBalanceLink.click();
        await expect(page).toHaveURL(WalletPage.URL);
        await expect(wallet.cardValue('الرصيد المتاح')).toBeVisible({ timeout: 20000 });
    });
});
