import { test, expect } from '../../../fixtures/wallet.fixture';
import { txListFrom } from '../../../pages/WalletTransactionsPage';

// ============================================================
//  سجل المعاملات – إجمالي الشحن = العمليات الناجحة بس (UC-2 / الـ PDF – دقة الفلوس)
//  قيد المعالجة / الفاشلة / الملغاة بره الحساب تمامًا
// ============================================================
test.describe('Wallet Transactions – Totals', () => {

    test('total top-ups counts only successful top-ups', async ({ transactions }) => {
        const list = await txListFrom(transactions.initialResponse!);
        test.skip(list.pagination.total_pages > 1, 'More than one page of transactions – the sum needs all pages');

        const topups = list.transactions.filter((t) => t.kind === 'topup');
        const successSum = topups.filter((t) => t.status === 'success').reduce((s, t) => s + Number(t.amount), 0);
        const otherSum = topups.filter((t) => t.status !== 'success').reduce((s, t) => s + Number(t.amount), 0);
        console.log(`✅ ناجحة: ${successSum.toFixed(2)} | ⏳ غير ناجحة: ${otherSum.toFixed(2)} | الإجمالي المعروض: ${list.summary.total_topups}`);

        expect(await transactions.getTotal('إجمالي الشحن')).toBeCloseTo(successSum, 2);
    });
});
