import { test, expect, walletUser } from '../../../fixtures/wallet.fixture';
import { WalletCampaignPage } from '../../../pages/WalletCampaignPage';

// ============================================================
//  حملة يدوية – نافذة "رصيد غير كافٍ" ➜ حفظ كمسودة
//  🧪 الرصيد صفر محاكاة
//  المتوقع (UC-3): الحملة تتحفظ "مسودة" من غير تشغيل ولا خصم + "تم حفظ الحملة كمسودة"
//                 + انتقال لصفحة الحملات اليدوية
//  بعد التيست: المسودة بتتحذف (الـ fixture)
// ============================================================
test.describe('Wallet Manual Campaign – Insufficient balance', () => {

    test('"حفظ كمسودة" from the dialog saves a draft', async ({ campaigns, page }) => {
        const blocked = await campaigns.blockRealCampaignSend();
        await campaigns.simulateBalance('0.00');
        const name = `Wallet Zero Draft ${Date.now()}`;
        await campaigns.manualToReview({ name, templateName: walletUser.templateName, phone: walletUser.recipientPhone });

        await campaigns.openStartDialog('manual');
        await expect(campaigns.insufficientDialog).toBeVisible({ timeout: 15000 });
        const saved = page.waitForResponse((r) => WalletCampaignPage.CAMPAIGN_API.test(r.url()) && r.request().method() === 'POST');
        await campaigns.insufficientDraftButton.click();
        const res = await saved;
        expect(res.status()).toBe(200);
        expect(res.request().postData()).toContain('"save_as_draft":true');
        campaigns.createdCampaigns.add(name);

        await expect(page.getByText(WalletCampaignPage.MSG.draftSaved).first()).toBeVisible({ timeout: 15000 });
        await expect(page).toHaveURL(WalletCampaignPage.MANUAL_URL);
        expect(await campaigns.getManualStatus(name)).toBe('مسودة');
        expect(blocked, 'A real (non-draft) campaign request was sent').toHaveLength(0);
    });
});
