import { test, expect, walletUser } from '../../../fixtures/wallet.fixture';
import { WalletPage, newTransactions } from '../../../pages/WalletPage';
import { WalletTransactionsPage, txListFrom } from '../../../pages/WalletTransactionsPage';

// ============================================================
//  حملة تلقائية – التفعيل لوحده مبيخصمش (UC-3)
//  Flow: المراجعة ➜ تفعيل الحملة ➜ بدء الحملة (تفعيل حقيقي)
//  المتوقع: الحملة "مفعلة" في الليست + مفيش أي خصم + مفيش كارد في السجل
//           (الكارد بيتعمل بس بعد أول خصم فعلي)
//  بعد التيست: الحملة بتتوقف على طول (الـ fixture) عشان الحدث يرجع متاح ومفيش رسايل تتبعت
// ============================================================
test.describe('Wallet Auto Campaign – Activation', () => {

    test('activating an auto campaign deducts nothing and creates no card', async ({ campaigns, page }) => {
        const before = await new WalletPage(page).open();
        const name = `Wallet Auto ${Date.now()}`;
        await campaigns.autoToReview({ name, templateName: walletUser.templateName });

        await campaigns.openStartDialog('auto');
        await expect(campaigns.confirmDialog).toBeVisible({ timeout: 15000 });
        const activated = page.waitForResponse((r) =>
            /\/api\/automated-campaigns/.test(r.url()) && r.request().method() !== 'GET', { timeout: 20000 });
        await campaigns.confirmStartButton.click();
        expect((await activated).status()).toBeLessThan(300);
        campaigns.activatedAutoCampaigns.add(name);

        // الحملة نشطة في الليست (زرار "إيقاف" ظاهر)
        await campaigns.auto.openAutoCampaigns();
        const row = page.locator('tr', { hasText: name }).first();
        await expect(row).toBeVisible({ timeout: 20000 });
        await expect(row.getByRole('button', { name: 'إيقاف' })).toBeVisible();

        const after = await new WalletPage(page).open();
        expect(newTransactions(before, after).filter((t) => t.kind !== 'topup'), 'Activation created a deduction').toHaveLength(0);

        const log = new WalletTransactionsPage(page);
        await log.open();
        expect((await txListFrom(await log.search(name))).transactions, 'Activated campaign already has a card').toHaveLength(0);
    });
});
