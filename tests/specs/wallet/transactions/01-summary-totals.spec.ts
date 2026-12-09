import { test, expect } from '../../../fixtures/wallet.fixture';
import { WalletPage } from '../../../pages/WalletPage';
import { txListFrom } from '../../../pages/WalletTransactionsPage';

// ============================================================
//  سجل المعاملات – الملخص المالي فوق السجل (UC-2)
//  المتوقع: إجمالي الشحن / إجمالي الخصومات = الـ API = نفس أرقام صفحة المحفظة
//           (من غير فترة محددة الإجماليات بتبقى من البداية لحد دلوقتي)
// ============================================================
test.describe('Wallet Transactions – Totals', () => {

    test('totals match the API and the wallet page', { tag: '@smoke' }, async ({ transactions, page }) => {
        const list = await txListFrom(transactions.initialResponse!);
        const topups = await transactions.getTotal('إجمالي الشحن');
        const deductions = await transactions.getTotal('إجمالي الخصومات');
        console.log(`🧾 إجمالي الشحن ${topups} | إجمالي الخصومات ${deductions}`);

        expect(topups).toBe(Number(list.summary.total_topups));
        expect(deductions).toBe(Number(list.summary.total_deductions));

        const wallet = await new WalletPage(page).open();
        expect(topups).toBe(Number(wallet.total_topups));
        expect(deductions).toBe(Number(wallet.total_deductions));
    });
});
