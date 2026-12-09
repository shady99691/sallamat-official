import { test, expect } from '../../../fixtures/wallet.fixture';
import { queryOf } from '../../../pages/WalletTransactionsPage';
import { parseUiDate } from '../../../pages/WalletPage';

// ============================================================
//  سجل المعاملات – ترتيب حسب تاريخ الإنشاء
//  المتوقع: sort=-created_at والكروت من الأحدث للأقدم حسب تاريخ الإنشاء
// ============================================================
test.describe('Wallet Transactions – Sorting', () => {

    test('sort by creation date (newest first)', async ({ transactions }) => {
        const res = await transactions.selectFilter('ترتيب حسب', 'تاريخ الإنشاء', 'sort=-created_at');
        expect(queryOf(res).get('sort')).toBe('-created_at');

        await expect.poll(async () => (await transactions.getCards()).length).toBeGreaterThan(0);
        const dates = (await transactions.getCards()).map((c) => parseUiDate(c.createdAt).getTime());
        for (let i = 1; i < dates.length; i++) {
            expect(dates[i - 1], `Card ${i} was created before card ${i + 1}`).toBeGreaterThanOrEqual(dates[i]);
        }
        await transactions.printCards('Sort by created');
    });
});
