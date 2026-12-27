import { test, expect } from '../../../fixtures/wallet.fixture';
import { WalletPage } from '../../../pages/WalletPage';

// ============================================================
//  سجل المعاملات – اختيارات "تصفية الحالة"
//  المتوقع: حالات الشحن الأربعة موجودة (الـ PDF كان مسمي الأولى "قيد المعالجة" واتغيّرت بقصد):
//  قيد المراجعة / ناجحة / فاشلة / ملغاة
//  الفلتر بيظهر بس لما نوع المعاملة = "شحن المحفظة" (الحالات دي بتاعة الشحن)
//  أي حالة زيادة بتتطبع كملاحظة (مثلًا "تعذّرت التسوية" = دفعة ناجحة لم تتم تسويتها – UC-1 A7)
// ============================================================
test.describe('Wallet Transactions – Status filter', () => {

    test('status filter has the four documented top-up statuses', async ({ transactions }) => {
        await expect(transactions.filterTrigger('نوع المعاملة')).toBeVisible({ timeout: 15000 });
        await expect(transactions.filterTrigger('تصفية الحالة'), 'Status filter should be hidden until the type is "شحن المحفظة"').toBeHidden();
        await transactions.selectFilter('نوع المعاملة', 'شحن المحفظة', 'filter[type]=topup');

        const options = await transactions.getFilterOptions('تصفية الحالة');
        console.log(`📋 Status options: ${options.join(' | ')}`);

        for (const status of WalletPage.TOPUP_STATUSES) {
            expect(options, `Missing status "${status}"`).toContain(status);
        }
        const extra = options.filter((o) => !(WalletPage.TOPUP_STATUSES as readonly string[]).includes(o));
        if (extra.length) {
            test.info().annotations.push({ type: 'note', description: `Extra statuses not in the PDF: ${extra.join(', ')}` });
        }
    });
});
