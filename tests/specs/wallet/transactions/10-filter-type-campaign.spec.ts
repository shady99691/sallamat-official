import { test, expect } from '../../../fixtures/wallet.fixture';
import { queryOf, txListFrom } from '../../../pages/WalletTransactionsPage';

// ============================================================
//  سجل المعاملات – نوع المعاملة: خصم الحملات
//  المتوقع (UC-2 A2): كروت خصم الحملات بس (أو "لا توجد نتائج مطابقة") + إجمالي الشحن = 0
// ============================================================
test.describe('Wallet Transactions – Type filter', () => {

    test('"خصم الحملات" shows only campaign deductions', async ({ transactions }) => {
        const res = await transactions.selectFilter('نوع المعاملة', 'خصم الحملات', 'filter[type]=campaign_deduction');
        expect(queryOf(res).get('filter[type]')).toBe('campaign_deduction');
        const list = await txListFrom(res);
        for (const t of list.transactions) expect(t.kind).toBe('campaign_deduction');

        if (list.transactions.length === 0) {
            await expect(transactions.noMatch).toBeVisible({ timeout: 15000 });
        } else {
            await expect.poll(async () => (await transactions.getCards()).length).toBe(list.transactions.length);
            for (const card of await transactions.getCards()) expect(card.title).not.toBe('شحن المحفظة');
        }
        expect(await transactions.getTotal('إجمالي الشحن')).toBe(0);
        await transactions.printCards('Type = خصم الحملات');
    });
});
