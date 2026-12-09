import { test, expect } from '../../../fixtures/wallet.fixture';
import { WalletTopUpPage } from '../../../pages/WalletTopUpPage';

// ============================================================
//  شحن المحفظة – مبلغ كبير جدًا (999,999,999 ج.م)
//  المتوقع (UC-1): "يرجى إدخال مبلغ صحيح ضمن حدود الشحن المسموح بها: (X) و(X) جنيه مصري."
//  🐞 Bug: مفيش حد أقصى – المبلغ بيتقبل و"متابعة للدفع" بيتفتح.
//     (قيم الحدود الفعلية مش مذكورة في الـ PDF – سؤال مفتوح للفريق)
//  التيست بيقع (Failed) طول ما الـ Bug موجود، ولما يتصلح هيعدّي لوحده.
// ============================================================
test.describe('Wallet Top-up – Limits', () => {

    test('an amount above the maximum top-up limit is rejected', { tag: '@bug' }, async ({ topUp, blockedTopUps }) => {
        test.info().annotations.push({ type: 'bug', description: 'Top-up accepts 999,999,999 EGP – no min/max limits are enforced' });

        await topUp.enterAmount('999999999');
        await topUp.expectRejected(WalletTopUpPage.MSG.limits);
        expect(blockedTopUps).toHaveLength(0);
    });
});
