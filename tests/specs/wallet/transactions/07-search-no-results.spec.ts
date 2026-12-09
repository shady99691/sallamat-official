import { test, expect } from '../../../fixtures/wallet.fixture';
import { txListFrom } from '../../../pages/WalletTransactionsPage';

// ============================================================
//  سجل المعاملات – بحث مفيهوش نتايج
//  المتوقع (UC-2 A4): "لا توجد نتائج مطابقة" ومفيش كروت
// ============================================================
test.describe('Wallet Transactions – Search', () => {

    test('search with no match shows "لا توجد نتائج مطابقة"', async ({ transactions }) => {
        const res = await transactions.search(`no_such_tx_${Date.now()}`);
        expect(res.status()).toBe(200);
        expect((await txListFrom(res)).transactions).toHaveLength(0);

        await expect(transactions.noMatch).toBeVisible({ timeout: 15000 });
        await expect(transactions.cards).toHaveCount(0);
    });
});
