import { test, expect } from '../../../fixtures/wallet.fixture';
import { apiDateToUi, parseUiDate } from '../../../pages/WalletPage';

// ============================================================
//  المحفظة – جدول "آخر المعاملات"
//  المتوقع: 5 معاملات بالكتير، مترتبين بتاريخ آخر تحديث من الأحدث للأقدم،
//           وكل صف = نفس المعاملة في الـ API (النوع / الحالة / المبلغ / التاريخ)
// ============================================================
test.describe('Wallet – Recent transactions', () => {

    test('shows at most 5 transactions sorted by last update (newest first)', async ({ wallet }) => {
        const api = wallet.info!.recent_transactions;
        const rows = await wallet.getRecentRows();
        await wallet.printSummary('Recent transactions');

        if (api.length === 0) {
            await expect(wallet.emptyRecent).toBeVisible();
            return;
        }

        expect(rows.length).toBeLessThanOrEqual(5);
        expect(rows.length).toBe(Math.min(api.length, 5));

        // الترتيب: كل صف تاريخه >= الصف اللي بعده
        const dates = rows.map((r) => parseUiDate(r.updatedAt).getTime());
        for (let i = 1; i < dates.length; i++) {
            expect(dates[i - 1], `Row ${i} is older than row ${i + 1}`).toBeGreaterThanOrEqual(dates[i]);
        }

        // كل صف = المعاملة اللي في نفس المكان في الـ API
        rows.forEach((row, i) => {
            expect(row.updatedAt, `Row ${i + 1} date`).toBe(apiDateToUi(api[i].last_updated_at));
            expect(row.amount.replace(/[\u2066-\u2069,]/g, ''), `Row ${i + 1} amount`).toContain(api[i].amount);
        });
    });
});
