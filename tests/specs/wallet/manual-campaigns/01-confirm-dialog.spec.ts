import { test, expect, walletUser } from '../../../fixtures/wallet.fixture';
import { WalletPage } from '../../../pages/WalletPage';
import { WalletCampaignPage } from '../../../pages/WalletCampaignPage';

// ============================================================
//  حملة يدوية – نافذة "تأكيد التشغيل" (UC-3)
//  Flow: الاسم ➜ أرقام محددة (+201210374619) ➜ القالب MESSGAE ➜ المراجعة ➜ إنشاء الحملة
//  المتوقع: رصيد المحفظة الحالي (= الـ API) / عدد المستلمين / سعر الرسالة 50.00 /
//           التكلفة المتوقعة = المستلمين × السعر + "التكلفة الإجمالية تقديرية..."
//  🛑 مفيش إرسال حقيقي: إنشاء الحملة بيتمنع قبل ما يوصل للسيرفر
// ============================================================
test.describe('Wallet Manual Campaign – Confirm dialog', () => {

    test('confirm dialog shows balance, recipients, price and estimated cost', { tag: '@smoke' }, async ({ campaigns, page }) => {
        const blocked = await campaigns.blockRealCampaignSend();
        const wallet = await new WalletPage(page).open();

        await campaigns.manualToReview({ name: `Wallet Confirm ${Date.now()}`, templateName: walletUser.templateName, phone: walletUser.recipientPhone });
        const recipients = await campaigns.getReviewRecipients();
        await campaigns.openStartDialog('manual');

        const dialog = campaigns.confirmDialog;
        await expect(dialog).toBeVisible({ timeout: 15000 });
        await campaigns.printDialog(dialog, 'تأكيد التشغيل');

        expect(await campaigns.dialogAmount(dialog, 'رصيد المحفظة الحالي')).toBe(Number(wallet.available_balance));
        expect(await campaigns.dialogAmount(dialog, 'عدد المستلمين')).toBe(recipients);
        expect(await campaigns.dialogAmount(dialog, 'سعر الرسالة')).toBe(WalletCampaignPage.MESSAGE_PRICE);
        expect(await campaigns.dialogAmount(dialog, 'التكلفة الإجمالية المتوقعة')).toBe(recipients * WalletCampaignPage.MESSAGE_PRICE);
        await expect(dialog).toContainText(WalletCampaignPage.MSG.estimateNote);
        await expect(campaigns.confirmStartButton).toBeVisible();
        await expect(campaigns.confirmCancelButton).toBeVisible();

        expect(blocked, 'Nothing should be sent before "بدء الحملة"').toHaveLength(0);
    });
});
