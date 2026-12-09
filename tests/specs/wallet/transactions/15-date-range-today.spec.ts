import { test, expect } from '../../../fixtures/wallet.fixture';
import { queryOf, txListFrom } from '../../../pages/WalletTransactionsPage';
import { isoDay, uiDay } from '../../../utils/dates';

// ============================================================
//  سجل المعاملات – الفترة الزمنية: النهارده بس (البداية = النهاية – مسموح)
//  المتوقع (UC-2): filter[from_date] = filter[to_date] = النهارده،
//                 والشحن بيظهر لو تاريخ إنشائه جوه الفترة
// ============================================================
test.describe('Wallet Transactions – Date range', () => {

    test('a one-day range (today) shows only today\'s transactions', async ({ transactions }) => {
        const today = isoDay(0);
        const res = await transactions.selectDateRange(today, today);
        expect(queryOf(res).get('filter[from_date]')).toBe(today);
        expect(queryOf(res).get('filter[to_date]')).toBe(today);

        const list = await txListFrom(res);
        await expect.poll(async () => (await transactions.getCards()).length).toBe(list.transactions.length);
        for (const card of await transactions.getCards()) {
            if (card.title === 'شحن المحفظة') expect(card.createdAt).toContain(uiDay(0));
        }
        await transactions.printCards(`Date range ${today}`);
    });
});
