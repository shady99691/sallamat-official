import { test, expect } from '../../../fixtures/wallet.fixture';
import { queryOf } from '../../../pages/WalletTransactionsPage';

// ============================================================
//  سجل المعاملات – أكتر من فلتر مع بعض + "مسح الكل"
//  المتوقع (UC-2): تغيير أي فلتر مبيعطلش الباقي (كلهم في نفس الـ request)،
//                 و"مسح الكل" بيرجّع الصفحة للافتراضي
// ============================================================
test.describe('Wallet Transactions – Combined filters', () => {

    test('filters work together and "مسح الكل" resets them', async ({ transactions }) => {
        const before = await transactions.cards.count();

        await transactions.selectFilter('نوع المعاملة', 'شحن المحفظة', 'filter[type]=topup');
        await transactions.selectFilter('تصفية الحالة', 'ناجحة', 'filter[status]=success');
        const res = await transactions.selectFilter('اتجاه الترتيب', 'من الأقدم للأحدث', 'sort=updated_at');

        const q = queryOf(res);
        expect(q.get('filter[type]')).toBe('topup');
        expect(q.get('filter[status]')).toBe('success');
        expect(q.get('sort')).toBe('updated_at');
        for (const card of await transactions.getCards()) {
            expect(card.title).toBe('شحن المحفظة');
            expect(card.status).toBe('ناجحة');
        }

        // "مسح الكل" ➜ الفلاتر ترجع للافتراضي (الموقع ممكن يرجّع النتايج من الكاش من غير request)
        await expect(transactions.clearAllButton).toBeVisible();
        await transactions.clearAllButton.click();
        await expect(transactions.filterTrigger('نوع المعاملة')).toHaveText('الكل');
        // النوع رجع "الكل" ➜ فلتر الحالة بيختفي (بيظهر بس مع "شحن المحفظة")
        await expect(transactions.filterTrigger('تصفية الحالة')).toBeHidden();
        await expect(transactions.filterTrigger('اتجاه الترتيب')).toHaveText('من الأحدث للأقدم');
        await expect(transactions.cards).toHaveCount(before, { timeout: 15000 });
        await expect(transactions.clearAllButton).toBeHidden();
    });
});
