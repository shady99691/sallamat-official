import { test, expect } from '../../../fixtures/wallet.fixture';
import { WalletTransactionsPage, txListFrom } from '../../../pages/WalletTransactionsPage';

// ============================================================
//  المحفظة – آخر المعاملات = أحدث 5 في سجل المعاملات الكامل بنفس الترتيب
//  (الـ PDF – البيانات والعرض)
// ============================================================
test.describe('Wallet – Recent transactions vs full log', () => {

    test('recent transactions are the newest 5 of the full transactions log', async ({ wallet, page }) => {
        const recent = await wallet.getRecentRows();

        const log = new WalletTransactionsPage(page);
        const full = await log.open();
        const top5 = full.transactions.slice(0, 5);
        await log.printCards('Full log');

        expect(recent.length).toBe(top5.length);
        recent.forEach((row, i) => {
            expect(row.amount.replace(/[\u2066-\u2069,]/g, ''), `Row ${i + 1} amount`).toContain(top5[i].amount);
        });
        // الـ API بتاع الصفحتين لازم يرجّع نفس المعاملات بنفس الترتيب
        expect(wallet.info!.recent_transactions.map((t) => t.last_updated_at))
            .toEqual(top5.map((t) => t.last_updated_at));
        expect(await txListFrom(log.initialResponse!)).toBeTruthy();
    });
});
