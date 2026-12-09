import { test, expect, walletUser } from '../../../fixtures/wallet.fixture';
import { WalletCampaignPage } from '../../../pages/WalletCampaignPage';

/** رصيد = سعر رسالة واحدة بالظبط */
const ONE_MESSAGE = WalletCampaignPage.MESSAGE_PRICE.toFixed(2);

// ============================================================
//  حملة يدوية – الرصيد = سعر رسالة واحدة بالظبط (50.00 ج.م) – مستلم واحد
//  🧪 الرصيد محاكاة (رد /api/wallet/show بس)
//  المتوقع (الـ PDF – الحدود): أقل قيمة تسمح بالبدء ➜ نافذة "تأكيد التشغيل"
//  🛑 مفيش إرسال حقيقي
// ============================================================
test.describe('Wallet Manual Campaign – Balance boundary', () => {

    test('balance equal to one message price can start a one-recipient campaign', async ({ campaigns }) => {
        await campaigns.blockRealCampaignSend();
        await campaigns.simulateBalance(ONE_MESSAGE);
        await campaigns.manualToReview({ name: `Wallet ${ONE_MESSAGE} ${Date.now()}`, templateName: walletUser.templateName, phone: walletUser.recipientPhone });

        await campaigns.openStartDialog('manual');
        await expect(campaigns.confirmDialog).toBeVisible({ timeout: 15000 });
        await expect(campaigns.insufficientDialog).toBeHidden();
        expect(await campaigns.dialogAmount(campaigns.confirmDialog, 'رصيد المحفظة الحالي')).toBe(Number(ONE_MESSAGE));
    });
});
