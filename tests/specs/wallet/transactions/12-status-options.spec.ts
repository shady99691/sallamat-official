import { test, expect } from '../../../fixtures/wallet.fixture';
import { WalletPage } from '../../../pages/WalletPage';

// ============================================================
//  سجل المعاملات – اختيارات "تصفية الحالة"
//  المتوقع (الـ PDF – القواميس): حالات الشحن الأربعة موجودة بنفس التسمية:
//  قيد المعالجة / ناجحة / فاشلة / ملغاة
//  أي حالة زيادة بتتطبع كملاحظة (مثلًا "تعذّرت التسوية" = دفعة ناجحة لم تتم تسويتها – UC-1 A7)
// ============================================================
test.describe('Wallet Transactions – Status filter', () => {

    test('status filter has the four documented top-up statuses', async ({ transactions }) => {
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
