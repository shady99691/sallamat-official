import { test, expect } from '../../../fixtures/wallet.fixture';

// ============================================================
//  المحفظة – دقة الفلوس: الرصيد المتاح = إجمالي المضاف − إجمالي المخصوم
//  (الـ PDF: "بعد كل عملية قارن الأرقام مع بعض – أي اختلاف بينهم Bug مالي")
//  الرصيد مستحيل يبقى سالب
// ============================================================
test.describe('Wallet – Balance equation', () => {

    test('available balance = total top-ups − total deductions, never negative', async ({ wallet }) => {
        const available = await wallet.getCardAmount('الرصيد المتاح');
        const added = await wallet.getCardAmount('إجمالي المبالغ المضافة');
        const deducted = await wallet.getCardAmount('إجمالي المبالغ المخصومة');

        console.log(`🧮 ${added} − ${deducted} = ${(added - deducted).toFixed(2)}  (available: ${available})`);
        expect(available).toBeCloseTo(added - deducted, 2);
        expect(available).toBeGreaterThanOrEqual(0);
    });
});
