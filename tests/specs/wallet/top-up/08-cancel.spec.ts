import { test, expect } from '../../../fixtures/wallet.fixture';
import { WalletPage, newTransactions } from '../../../pages/WalletPage';

// ============================================================
//  شحن المحفظة – إلغاء
//  المتوقع: يرجع لصفحة المحفظة، ومفيش أي عملية شحن اتعملت (ولا request اتبعت)
//  (الأكونت مشترك – بنقارن المعاملات الجديدة مش الرصيد الإجمالي)
// ============================================================
test.describe('Wallet Top-up – Cancel', () => {

    test('cancel returns to the wallet without creating a top-up', async ({ topUp, page, blockedTopUps }) => {
        const wallet = new WalletPage(page);
        const before = await wallet.open();
        await topUp.open();

        await topUp.enterAmount('100');
        await topUp.cancelButton.click();

        await expect(page).toHaveURL(WalletPage.URL);
        expect(blockedTopUps, 'A top-up request was sent').toHaveLength(0);

        const after = await wallet.open();
        const added = newTransactions(before, after).filter((t) => t.kind === 'topup' && Number(t.amount) === 100);
        expect(added, 'A 100 EGP top-up appeared after cancel').toHaveLength(0);
    });
});
