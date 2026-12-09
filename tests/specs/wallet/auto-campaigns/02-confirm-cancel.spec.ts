import { test, expect, walletUser } from '../../../fixtures/wallet.fixture';

// ============================================================
//  حملة تلقائية – "إلغاء" في نافذة تأكيد التشغيل
//  المتوقع: النافذة تتقفل، نفضل في المراجعة، ومفيش تفعيل اتبعت
// ============================================================
test.describe('Wallet Auto Campaign – Confirm dialog', () => {

    test('cancel closes the dialog without activating the campaign', async ({ campaigns, page }) => {
        const blocked = await campaigns.blockRealCampaignSend();
        const name = `Wallet Auto Cancel ${Date.now()}`;
        await campaigns.autoToReview({ name, templateName: walletUser.templateName });

        await campaigns.openStartDialog('auto');
        await expect(campaigns.confirmDialog).toBeVisible({ timeout: 15000 });
        await campaigns.confirmCancelButton.click();

        await expect(campaigns.confirmDialog).toBeHidden({ timeout: 10000 });
        await expect(campaigns.auto.activateCampaignButton).toBeVisible();
        await expect(page.getByText(name, { exact: true })).toBeVisible();
        expect(blocked).toHaveLength(0);
    });
});
