import { test, expect } from '../../../fixtures/wallet.fixture';
import { WalletTopUpPage } from '../../../pages/WalletTopUpPage';

// ============================================================
//  شحن المحفظة – مبلغ سالب (-5)
//  المتوقع (UC-1): "يرجى إدخال مبلغ شحن صحيح." + متابعة للدفع مقفول
// ============================================================
test.describe('Wallet Top-up – Validation', () => {

    test('negative amount is rejected', async ({ topUp, blockedTopUps }) => {
        await topUp.enterAmount('-5');
        await topUp.expectRejected(WalletTopUpPage.MSG.invalid);
        expect(blockedTopUps).toHaveLength(0);
    });
});
