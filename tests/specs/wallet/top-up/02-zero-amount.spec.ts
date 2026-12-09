import { test, expect } from '../../../fixtures/wallet.fixture';
import { WalletTopUpPage } from '../../../pages/WalletTopUpPage';

// ============================================================
//  شحن المحفظة – المبلغ = 0
//  المتوقع (UC-1): المبلغ لازم يكون موجب ➜ "يرجى إدخال مبلغ شحن صحيح." + متابعة للدفع مقفول
// ============================================================
test.describe('Wallet Top-up – Validation', () => {

    test('zero amount is rejected', async ({ topUp, blockedTopUps }) => {
        await topUp.enterAmount('0');
        await topUp.expectRejected(WalletTopUpPage.MSG.invalid);
        expect(blockedTopUps).toHaveLength(0);
    });
});
