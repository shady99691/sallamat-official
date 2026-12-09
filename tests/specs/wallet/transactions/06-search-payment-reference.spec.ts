import { test, expect } from '../../../fixtures/wallet.fixture';
import { txListFrom } from '../../../pages/WalletTransactionsPage';

// ============================================================
//  سجل المعاملات – البحث بجزء من مرجع الدفع (بحث جزئي)
//  المتوقع (UC-2): يظهر بس الشحن اللي مرجعه فيه النص ده
// ============================================================
test.describe('Wallet Transactions – Search', () => {

    test('partial payment reference finds only the matching top-up', async ({ transactions }) => {
        const list = await txListFrom(transactions.initialResponse!);
        const reference = list.transactions.find((t) => t.topup?.payment_reference)?.topup?.payment_reference;
        test.skip(!reference, 'No top-up with a payment reference to search for');
        const keyword = reference!.slice(0, 8);

        const res = await transactions.search(keyword);
        expect(res.status()).toBe(200);
        const found = (await txListFrom(res)).transactions;
        expect(found.length).toBeGreaterThan(0);
        for (const t of found) expect(t.topup?.payment_reference ?? '').toContain(keyword);

        await expect.poll(async () => (await transactions.getCards()).length).toBe(found.length);
        for (const card of await transactions.getCards()) expect(card.reference).toContain(keyword);
        await transactions.printCards(`Search "${keyword}"`);
    });
});
