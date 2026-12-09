import { test, expect } from '../../../fixtures/wallet.fixture';
import { txListFrom } from '../../../pages/WalletTransactionsPage';
import { previousMonthDays } from '../../../utils/dates';

// ============================================================
//  سجل المعاملات – فترة مفيهاش معاملات (يومين في الشهر اللي فات – قبل ما المحفظة تتعمل)
//  المتوقع (UC-2 A1): "لا توجد معاملات مسجلة" + الإجماليات = 0
//  الـ PDF بيفرق بين الحالتين: فترة فاضية ➜ "لا توجد معاملات مسجلة"
//                              بحث / فلاتر من غير نتايج ➜ "لا توجد نتائج مطابقة"
//  🐞 Bug: الفترة الفاضية بتعرض نص مختلف عن الـ PDF
//     (demo: "لا توجد نتائج مطابقة" – dev: "لا توجد معاملات خلال الفترة المحددة")
//  التيست بيقع (Failed) طول ما الـ Bug موجود، ولما يتصلح هيعدّي لوحده.
// ============================================================
test.describe('Wallet Transactions – Date range', () => {

    test('a period with no transactions shows "لا توجد معاملات مسجلة" and zero totals', { tag: '@bug' }, async ({ transactions }) => {
        test.info().annotations.push({ type: 'bug', description: 'Empty period shows "لا توجد نتائج مطابقة" instead of "لا توجد معاملات مسجلة"' });

        const [from, to] = previousMonthDays(2, 3);
        const res = await transactions.selectDateRange(from, to, 1);
        const list = await txListFrom(res);
        expect(list.transactions, `Expected no transactions between ${from} and ${to}`).toHaveLength(0);

        await expect(transactions.cards).toHaveCount(0, { timeout: 15000 });
        expect(await transactions.getTotal('إجمالي الشحن')).toBe(0);
        expect(await transactions.getTotal('إجمالي الخصومات')).toBe(0);

        await expect(transactions.noTransactions, 'Expected the documented text "لا توجد معاملات مسجلة"').toBeVisible();
    });
});
