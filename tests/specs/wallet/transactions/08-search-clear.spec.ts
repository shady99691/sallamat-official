import { test, expect } from '../../../fixtures/wallet.fixture';

// ============================================================
//  سجل المعاملات – مسح البحث يرجّع كل المعاملات
// ============================================================
test.describe('Wallet Transactions – Search', () => {

    test('clearing the search shows all transactions again', async ({ transactions }) => {
        const before = await transactions.cards.count();
        await transactions.search(`no_such_tx_${Date.now()}`);
        await expect(transactions.cards).toHaveCount(0);

        await transactions.clearSearch();
        await expect(transactions.cards).toHaveCount(before, { timeout: 15000 });
    });
});
