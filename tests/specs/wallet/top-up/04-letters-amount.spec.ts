import { test, expect } from '../../../fixtures/wallet.fixture';
import { WalletTopUpPage } from '../../../pages/WalletTopUpPage';

// ============================================================
//  شحن المحفظة – حروف بدل أرقام ("abc")
//  المتوقع (UC-1): "يرجى إدخال مبلغ شحن صحيح." + متابعة للدفع مقفول
// ============================================================
test.describe('Wallet Top-up – Validation', () => {

    test('non-numeric amount is rejected', async ({ topUp, blockedTopUps }) => {
        await topUp.enterAmount('abc');
        await topUp.expectRejected(WalletTopUpPage.MSG.invalid);
        expect(blockedTopUps).toHaveLength(0);
    });
});
