import { test, expect, walletUser } from '../../../fixtures/wallet.fixture';
import { WalletCampaignPage } from '../../../pages/WalletCampaignPage';

/** سعر الرسالة − قرش */
const BELOW_PRICE = (WalletCampaignPage.MESSAGE_PRICE - 0.01).toFixed(2);

// ============================================================
//  حملة يدوية – الرصيد = سعر الرسالة − قرش (49.99 ج.م) – قيمة حدية
//  🧪 الرصيد محاكاة (رد /api/wallet/show بس)
//  المتوقع (الـ PDF – الحدود): ممنوع البدء ➜ نافذة "رصيد غير كافٍ"
// ============================================================
test.describe('Wallet Manual Campaign – Insufficient balance', () => {

    test('balance one piaster below the message price cannot start', async ({ campaigns }) => {
        const blocked = await campaigns.blockRealCampaignSend();
        await campaigns.simulateBalance(BELOW_PRICE);
        await campaigns.manualToReview({ name: `Wallet ${BELOW_PRICE} ${Date.now()}`, templateName: walletUser.templateName, phone: walletUser.recipientPhone });

        await campaigns.openStartDialog('manual');
        await expect(campaigns.insufficientDialog).toBeVisible({ timeout: 15000 });
        expect(await campaigns.dialogAmount(campaigns.insufficientDialog, 'رصيد المحفظة الحالي')).toBe(Number(BELOW_PRICE));
        await expect(campaigns.confirmDialog).toBeHidden();
        expect(blocked).toHaveLength(0);
    });
});
