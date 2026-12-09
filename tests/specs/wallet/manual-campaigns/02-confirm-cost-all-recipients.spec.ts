import { test, expect, walletUser } from '../../../fixtures/wallet.fixture';
import { WalletCampaignPage } from '../../../pages/WalletCampaignPage';

// ============================================================
//  حملة يدوية – التكلفة المتوقعة مع أكتر من مستلم ("تحديد الكل")
//  المتوقع (UC-3): التكلفة الإجمالية المتوقعة = عدد المستلمين × سعر الرسالة (50.00)
//  🧪 الرصيد محاكاة (100,000 ج.م) عشان يغطي كل المستلمين ونافذة "تأكيد التشغيل" تظهر
//     (الرصيد الحقيقي ممكن ميكفيش: كل العملاء × 50 ج.م)
//  🛑 مفيش إرسال حقيقي
// ============================================================
test.describe('Wallet Manual Campaign – Confirm dialog', () => {

    test('estimated cost = recipients × message price for many recipients', async ({ campaigns }) => {
        await campaigns.blockRealCampaignSend();
        await campaigns.simulateBalance('100000.00');
        await campaigns.manualToReview({ name: `Wallet Cost ${Date.now()}`, templateName: walletUser.templateName, allAudience: true });
        const recipients = await campaigns.getReviewRecipients();
        expect(recipients, 'Select-all should pick more than one customer').toBeGreaterThan(1);

        await campaigns.openStartDialog('manual');
        await expect(campaigns.confirmDialog).toBeVisible({ timeout: 15000 });
        await campaigns.printDialog(campaigns.confirmDialog, `تأكيد التشغيل – ${recipients} مستلم`);

        expect(await campaigns.dialogAmount(campaigns.confirmDialog, 'عدد المستلمين')).toBe(recipients);
        expect(await campaigns.dialogAmount(campaigns.confirmDialog, 'التكلفة الإجمالية المتوقعة'))
            .toBe(recipients * WalletCampaignPage.MESSAGE_PRICE);
    });
});
