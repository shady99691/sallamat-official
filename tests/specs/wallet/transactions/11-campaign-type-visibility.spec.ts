import { test, expect } from '../../../fixtures/wallet.fixture';

// ============================================================
//  سجل المعاملات – فلتر "نوع الحملة"
//  المتوقع (UC-2): بيظهر بس لما نوع المعاملة = "خصم الحملات"
//  🐞 Bug: الفلتر ظاهر على طول (حتى مع "الكل" و"شحن المحفظة").
//  التيست بيقع (Failed) طول ما الـ Bug موجود، ولما يتصلح هيعدّي لوحده.
// ============================================================
test.describe('Wallet Transactions – Campaign type filter', () => {

    test('"نوع الحملة" appears only when the type is "خصم الحملات"', { tag: '@bug' }, async ({ transactions }) => {
        test.info().annotations.push({ type: 'bug', description: '"نوع الحملة" filter is always visible, not only for campaign deductions' });

        // نوع المعاملة = الكل ➜ مخفي
        await expect(transactions.filterTrigger('نوع الحملة')).toBeHidden();

        // خصم الحملات ➜ يظهر
        await transactions.selectFilter('نوع المعاملة', 'خصم الحملات', 'filter[type]=campaign_deduction');
        await expect(transactions.filterTrigger('نوع الحملة')).toBeVisible();

        // شحن المحفظة ➜ يختفي تاني
        await transactions.selectFilter('نوع المعاملة', 'شحن المحفظة', 'filter[type]=topup');
        await expect(transactions.filterTrigger('نوع الحملة')).toBeHidden();
    });
});
