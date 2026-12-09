import { test, expect, walletUser } from '../../../fixtures/wallet.fixture';

// ============================================================
//  حملة يدوية – "إلغاء" في نافذة تأكيد التشغيل
//  المتوقع: النافذة تتقفل، نفضل في خطوة المراجعة بنفس البيانات، ومفيش أي request إنشاء اتبعت
// ============================================================
test.describe('Wallet Manual Campaign – Confirm dialog', () => {

    test('cancel closes the dialog without creating the campaign', async ({ campaigns, page }) => {
        const blocked = await campaigns.blockRealCampaignSend();
        const name = `Wallet Cancel ${Date.now()}`;
        await campaigns.manualToReview({ name, templateName: walletUser.templateName, phone: walletUser.recipientPhone });

        await campaigns.openStartDialog('manual');
        await expect(campaigns.confirmDialog).toBeVisible({ timeout: 15000 });
        await campaigns.confirmCancelButton.click();

        await expect(campaigns.confirmDialog).toBeHidden({ timeout: 10000 });
        await expect(campaigns.reviewStepTitle).toBeVisible();
        await expect(page.getByText(name, { exact: true })).toBeVisible();
        await expect(page.getByText(walletUser.templateName, { exact: true }).first()).toBeVisible();
        expect(blocked).toHaveLength(0);
    });
});
