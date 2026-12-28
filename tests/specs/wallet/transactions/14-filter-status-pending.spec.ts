import { test, expect } from '../../../fixtures/wallet.fixture';
import { queryOf, txListFrom } from '../../../pages/WalletTransactionsPage';

// ============================================================
//  سجل المعاملات – تصفية الحالة: قيد المراجعة
//  المتوقع: كل الكروت "قيد المراجعة"، وإجمالي الشحن = 0
//  (الشحن اللي لسه قيد المراجعة مش بيدخل الإجمالي – UC-2)
//  🐞 BUG-06: الفلتر اسمه "قيد المراجعة" والكارت مكتوب عليه "قيد المعالجة" (بيقع لو فيه شحنة معلّقة)
// ============================================================
test.describe('Wallet Transactions – Status filter', () => {
    // بج معروف ➜ المفروض يقع، فمفيش retry
    test.describe.configure({ retries: 0 });

    test('"قيد المراجعة" shows only pending transactions and they are not in the total', { tag: '@bug' }, async ({ transactions }) => {
        test.info().annotations.push({ type: 'bug', description: 'BUG-06 (bug-reports/wallet): the pending status is "قيد المراجعة" in the filter but "قيد المعالجة" on the card' });

        // فلتر الحالة بيظهر بس مع "شحن المحفظة"
        await transactions.selectFilter('نوع المعاملة', 'شحن المحفظة', 'filter[type]=topup');
        const res = await transactions.selectFilter('تصفية الحالة', 'قيد المراجعة', 'filter[status]=pending');
        expect(queryOf(res).get('filter[type]')).toBe('topup');
        expect(queryOf(res).get('filter[status]')).toBe('pending');
        const list = await txListFrom(res);
        for (const t of list.transactions) expect(t.status).toBe('pending');

        if (list.transactions.length === 0) {
            await expect(transactions.noMatch).toBeVisible({ timeout: 15000 });
        } else {
            await expect.poll(async () => (await transactions.getCards()).length).toBe(list.transactions.length);
            for (const card of await transactions.getCards()) expect(card.status).toBe('قيد المراجعة');
        }
        expect(await transactions.getTotal('إجمالي الشحن')).toBe(0);
        await transactions.printCards('Status = قيد المراجعة');
    });
});
