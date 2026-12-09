import { test, expect } from '../../../fixtures/wallet.fixture';

// ============================================================
//  شحن المحفظة – مبلغ بكسور عشرية (10.55)
//  المتوقع (UC-1): مسموح بالكسور ➜ مفيش خطأ، متابعة للدفع مفتوح، والملخص = 10.55
// ============================================================
test.describe('Wallet Top-up – Validation', () => {

    test('decimal amount is accepted', async ({ topUp }) => {
        await topUp.enterAmount('10.55');
        await topUp.expectAccepted();
        await expect(topUp.summaryAmount).toHaveText(/10\.55/);
        await expect(topUp.summaryAdded).toHaveValue(/10\.55.*ج\.م/);
    });
});
