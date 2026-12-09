import { test, expect } from '../../../fixtures/wallet.fixture';
import { WalletPage, newTransactions } from '../../../pages/WalletPage';
import { WalletTopUpPage } from '../../../pages/WalletTopUpPage';

// ============================================================
//  شحن المحفظة – تعذر بدء الدفع
//  Flow: مبلغ 10 ➜ متابعة للدفع ➜ السيرفر بيرجّع خطأ
//        (الـ fixture بيمنع الـ request قبل ما يوصل – مفيش عملية شحن حقيقية)
//  المتوقع (UC-1): "تعذر بدء عملية الدفع. يرجى المحاولة مرة أخرى." + نفضل في صفحة الشحن + مفيش شحن اتضاف
// ============================================================
test.describe('Wallet Top-up – Payment start failure', () => {

    test('a failed payment start shows the error and adds nothing', async ({ topUp, page, blockedTopUps }) => {
        const wallet = new WalletPage(page);
        const before = await wallet.open();
        await topUp.open();

        await topUp.enterAmount('10');
        await topUp.continueButton.click();

        await expect(topUp.message(WalletTopUpPage.MSG.startFailed)).toBeVisible({ timeout: 15000 });
        await expect(page).toHaveURL(WalletTopUpPage.URL);
        expect(blockedTopUps).toEqual(['{"amount":10}']);

        const after = await wallet.open();
        const added = newTransactions(before, after).filter((t) => t.kind === 'topup' && Number(t.amount) === 10);
        expect(added, 'A 10 EGP top-up appeared after the failed start').toHaveLength(0);
    });
});
