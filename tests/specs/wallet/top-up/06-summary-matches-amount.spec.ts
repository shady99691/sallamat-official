import { test, expect } from '../../../fixtures/wallet.fixture';

// ============================================================
//  شحن المحفظة – ملخص الشحن قبل الدفع (UC-1 خطوة 4)
//  المتوقع: المبلغ + العملة (جنيه مصري) + الرصيد اللي هيتضاف فعليًا – التلاتة متطابقين
// ============================================================
test.describe('Wallet Top-up – Summary', () => {

    test('summary shows the same amount, EGP currency and the balance to be added', { tag: '@smoke' }, async ({ topUp }) => {
        await topUp.enterAmount('250');
        await topUp.expectAccepted();

        await expect(topUp.summaryAmount).toHaveText(/^\s*250\.00\s*$/);
        await expect(topUp.summaryCurrency).toHaveText('جنيه مصري');
        await expect(topUp.summaryAdded).toHaveValue(/250\.00.*ج\.م/);
        console.log(`🧾 Summary: ${await topUp.summaryAmount.innerText()} | ${await topUp.summaryCurrency.innerText()} | ${await topUp.summaryAdded.inputValue()}`);
    });
});
