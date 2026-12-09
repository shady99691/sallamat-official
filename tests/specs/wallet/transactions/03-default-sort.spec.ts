import { test, expect } from '../../../fixtures/wallet.fixture';
import { queryOf } from '../../../pages/WalletTransactionsPage';
import { parseUiDate } from '../../../pages/WalletPage';

// ============================================================
//  سجل المعاملات – الترتيب الافتراضي
//  المتوقع (UC-2): تاريخ آخر تحديث – من الأحدث للأقدم (sort=-updated_at)
// ============================================================
test.describe('Wallet Transactions – Sorting', () => {

    test('default sort is last update, newest first', async ({ transactions }) => {
        expect(queryOf(transactions.initialResponse!).get('sort')).toBe('-updated_at');
        await expect(transactions.filterTrigger('ترتيب حسب')).toHaveText('تاريخ آخر تحديث');
        await expect(transactions.filterTrigger('اتجاه الترتيب')).toHaveText('من الأحدث للأقدم');

        const dates = (await transactions.getCards()).map((c) => parseUiDate(c.updatedAt).getTime());
        for (let i = 1; i < dates.length; i++) {
            expect(dates[i - 1], `Card ${i} is older than card ${i + 1}`).toBeGreaterThanOrEqual(dates[i]);
        }
        await transactions.printCards('Default sort');
    });
});
