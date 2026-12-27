import { test, expect } from '../../../fixtures/wallet.fixture';
import { queryOf, txListFrom } from '../../../pages/WalletTransactionsPage';

// ============================================================
//  سجل المعاملات – تصفية الحالة: ناجحة
//  المتوقع (UC-2 A3): كل الكروت "ناجحة" (filter[status]=success)
// ============================================================
test.describe('Wallet Transactions – Status filter', () => {

    test('"ناجحة" shows only successful transactions', async ({ transactions }) => {
        // فلتر الحالة بيظهر بس مع "شحن المحفظة"
        await transactions.selectFilter('نوع المعاملة', 'شحن المحفظة', 'filter[type]=topup');
        const res = await transactions.selectFilter('تصفية الحالة', 'ناجحة', 'filter[status]=success');
        expect(queryOf(res).get('filter[type]')).toBe('topup');
        expect(queryOf(res).get('filter[status]')).toBe('success');
        const list = await txListFrom(res);
        for (const t of list.transactions) expect(t.status).toBe('success');

        await expect.poll(async () => (await transactions.getCards()).length).toBe(list.transactions.length);
        for (const card of await transactions.getCards()) expect(card.status).toBe('ناجحة');
        await transactions.printCards('Status = ناجحة');
    });
});
