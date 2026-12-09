import { test, expect } from '../../../fixtures/wallet.fixture';
import { txListFrom } from '../../../pages/WalletTransactionsPage';
import { apiDateToUi } from '../../../pages/WalletPage';

// ============================================================
//  سجل المعاملات – كارت شحن المحفظة (UC-2)
//  المتوقع: نوع المعاملة "شحن المحفظة" | مصدر الدفع: Shopify | الحالة | تاريخ الإنشاء |
//           تاريخ آخر تحديث | مرجع الدفع | المبلغ موجب (+) بالجنيه ورقمين عشريين
// ============================================================
test.describe('Wallet Transactions – Top-up card', () => {

    test('top-up card shows all the documented fields', async ({ transactions }) => {
        const list = await txListFrom(transactions.initialResponse!);
        const index = list.transactions.findIndex((t) => t.kind === 'topup');
        test.skip(index < 0, 'No top-up transaction on this account');
        const api = list.transactions[index];
        const card = (await transactions.getCards())[index];
        console.table(card);

        expect(card.title).toBe('شحن المحفظة');
        expect(card.subtitle).toBe('مصدر الدفع: Shopify');
        expect(card.status).not.toBe('');
        expect(card.createdAt).toBe(apiDateToUi(api.created_at));
        expect(card.updatedAt).toBe(apiDateToUi(api.last_updated_at));
        expect(card.reference).toBe(api.topup!.payment_reference);
        const amount = card.amount.replace(/[\u2066-\u2069]/g, '');
        expect(amount).toMatch(/^\+[\d,]+\.\d{2} ج\.م$/);
        expect(amount.replace(/,/g, '')).toContain(api.amount);
    });
});
