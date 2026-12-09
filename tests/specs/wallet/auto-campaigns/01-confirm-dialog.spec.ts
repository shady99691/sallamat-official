import { test, expect, walletUser } from '../../../fixtures/wallet.fixture';
import { WalletPage } from '../../../pages/WalletPage';
import { WalletCampaignPage } from '../../../pages/WalletCampaignPage';

// ============================================================
//  حملة تلقائية – نافذة "تأكيد التشغيل" (UC-3)
//  Flow: الاسم ➜ الوصف ➜ أول حدث متاح ➜ القالب MESSGAE ➜ المراجعة ➜ تفعيل الحملة
//  المتوقع: سعر الرسالة 50.00 + رصيد المحفظة الحالي (= الـ API) +
//           "لضمان استمرار تشغيل حملاتك دون توقف يجب توفر رصيد يسمح باستمرار إرسال الرسائل."
//  🛑 مفيش تفعيل حقيقي: الـ request بيتمنع قبل ما يوصل للسيرفر
// ============================================================
test.describe('Wallet Auto Campaign – Confirm dialog', () => {

    test('confirm dialog shows the message price, balance and the warning', { tag: '@smoke' }, async ({ campaigns, page }) => {
        const blocked = await campaigns.blockRealCampaignSend();
        const wallet = await new WalletPage(page).open();

        await campaigns.autoToReview({ name: `Wallet Auto Confirm ${Date.now()}`, templateName: walletUser.templateName });
        await campaigns.openStartDialog('auto');

        const dialog = campaigns.confirmDialog;
        await expect(dialog).toBeVisible({ timeout: 15000 });
        await campaigns.printDialog(dialog, 'تأكيد التشغيل – تلقائية');

        expect(await campaigns.dialogAmount(dialog, 'سعر الرسالة')).toBe(WalletCampaignPage.MESSAGE_PRICE);
        expect(await campaigns.dialogAmount(dialog, 'رصيد المحفظة الحالي')).toBe(Number(wallet.available_balance));
        await expect(dialog).toContainText(WalletCampaignPage.MSG.autoWarning);
        await expect(campaigns.confirmStartButton).toBeVisible();
        await expect(campaigns.confirmCancelButton).toBeVisible();
        expect(blocked).toHaveLength(0);
    });
});
