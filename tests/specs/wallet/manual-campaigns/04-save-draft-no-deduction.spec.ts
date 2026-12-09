import { test, expect, walletUser } from '../../../fixtures/wallet.fixture';
import { WalletPage, newTransactions } from '../../../pages/WalletPage';
import { WalletTransactionsPage, txListFrom } from '../../../pages/WalletTransactionsPage';
import { WalletCampaignPage } from '../../../pages/WalletCampaignPage';

// ============================================================
//  حملة يدوية – حفظ كمسودة (UC-3: الإنشاء والحفظ كمسودة من غير أي خصم)
//  Flow: الاسم ➜ عميل ➜ القالب ➜ المراجعة ➜ "حفظ كمسودة"
//  المتوقع: "تم حفظ الحملة كمسودة" + الحالة "مسودة" + مفيش خصم + مفيش كارد في السجل
//  بعد التيست: المسودة بتتحذف (الـ fixture)
// ============================================================
test.describe('Wallet Manual Campaign – Draft', () => {

    test('saving as draft does not deduct and creates no transaction card', async ({ campaigns, page }) => {
        const before = await new WalletPage(page).open();
        const name = `Wallet Draft ${Date.now()}`;
        await campaigns.manualToReview({ name, templateName: walletUser.templateName, phone: walletUser.recipientPhone });

        const saved = page.waitForResponse((r) => WalletCampaignPage.CAMPAIGN_API.test(r.url()) && r.request().method() === 'POST');
        await campaigns.wizardDraftButton.click();
        expect((await saved).status()).toBe(200);
        campaigns.createdCampaigns.add(name);

        await expect(page.getByText(WalletCampaignPage.MSG.draftSaved).first()).toBeVisible({ timeout: 15000 });
        expect(await campaigns.getManualStatus(name)).toBe('مسودة');

        const after = await new WalletPage(page).open();
        expect(newTransactions(before, after).filter((t) => t.kind !== 'topup'), 'A deduction appeared for a draft').toHaveLength(0);

        const log = new WalletTransactionsPage(page);
        await log.open();
        expect((await txListFrom(await log.search(name))).transactions, 'Draft campaign has a card in the log').toHaveLength(0);
    });
});
