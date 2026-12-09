import { test, expect } from '../../../fixtures/wallet.fixture';
import { WalletTopUpPage } from '../../../pages/WalletTopUpPage';

// ============================================================
//  شحن المحفظة – المبلغ فاضي
//  Flow: نكتب مبلغ ➜ نمسحه ➜ نطلع من الحقل
//  المتوقع (UC-1): منع المتابعة + "يرجى إدخال مبلغ الشحن."
// ============================================================
test.describe('Wallet Top-up – Validation', () => {

    test('empty amount blocks continue and shows "يرجى إدخال مبلغ الشحن."', async ({ topUp, blockedTopUps }) => {
        await topUp.enterAmount('5');
        await topUp.enterAmount('');

        await expect(topUp.continueButton).toBeDisabled();
        await topUp.expectRejected(WalletTopUpPage.MSG.empty);
        expect(blockedTopUps).toHaveLength(0);
    });
});
