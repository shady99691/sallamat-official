import { test, expect } from '../../../fixtures/wallet.fixture';
import { queryOf } from '../../../pages/WalletTransactionsPage';
import { parseUiDate } from '../../../pages/WalletPage';

// ============================================================
//  سجل المعاملات – اتجاه الترتيب: من الأقدم للأحدث
//  المتوقع: sort=updated_at والكروت من الأقدم للأحدث
// ============================================================
test.describe('Wallet Transactions – Sorting', () => {

    test('oldest first sorts cards ascending by last update', async ({ transactions }) => {
        const res = await transactions.selectFilter('اتجاه الترتيب', 'من الأقدم للأحدث', 'sort=updated_at');
        expect(queryOf(res).get('sort')).toBe('updated_at');

        await expect.poll(async () => (await transactions.getCards()).length).toBeGreaterThan(0);
        const dates = (await transactions.getCards()).map((c) => parseUiDate(c.updatedAt).getTime());
        for (let i = 1; i < dates.length; i++) {
            expect(dates[i - 1], `Card ${i} is newer than card ${i + 1}`).toBeLessThanOrEqual(dates[i]);
        }
        await transactions.printCards('Oldest first');
    });
});
