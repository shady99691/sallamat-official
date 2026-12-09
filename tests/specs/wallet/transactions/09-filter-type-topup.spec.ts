import { test, expect } from '../../../fixtures/wallet.fixture';
import { queryOf, txListFrom } from '../../../pages/WalletTransactionsPage';

// ============================================================
//  سجل المعاملات – نوع المعاملة: شحن المحفظة
//  المتوقع (UC-2 A2): كروت الشحن بس + الإجماليات بتتحسب على النتايج (الخصومات = 0)
// ============================================================
test.describe('Wallet Transactions – Type filter', () => {

    test('"شحن المحفظة" shows only top-ups', async ({ transactions }) => {
        const res = await transactions.selectFilter('نوع المعاملة', 'شحن المحفظة', 'filter[type]=topup');
        expect(queryOf(res).get('filter[type]')).toBe('topup');
        const list = await txListFrom(res);
        for (const t of list.transactions) expect(t.kind).toBe('topup');

        await expect.poll(async () => (await transactions.getCards()).length).toBe(list.transactions.length);
        for (const card of await transactions.getCards()) expect(card.title).toBe('شحن المحفظة');
        expect(await transactions.getTotal('إجمالي الخصومات')).toBe(0);
        await transactions.printCards('Type = شحن المحفظة');
    });
});
