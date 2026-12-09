import { test, expect, walletUser } from '../../../fixtures/wallet.fixture';
import { WalletCampaignPage } from '../../../pages/WalletCampaignPage';

// ============================================================
//  حملة يدوية – الرصيد = 0 ➜ نافذة "رصيد غير كافٍ" (UC-3 A1)
//  🧪 الرصيد صفر محاكاة (بنعدّل رد /api/wallet/show بس – الرصيد الحقيقي زي ما هو)
//  المتوقع: منع التشغيل + "رصيد محفظتك غير كافٍ لبدء الحملة." + الرصيد الحالي 0.00 +
//           سعر الرسالة 50.00 + 3 اختيارات: شحن المحفظة / حفظ كمسودة / إلغاء
// ============================================================
test.describe('Wallet Manual Campaign – Insufficient balance', () => {

    test('zero balance shows the insufficient balance dialog instead of starting', async ({ campaigns }) => {
        const blocked = await campaigns.blockRealCampaignSend();
        await campaigns.simulateBalance('0.00');
        await campaigns.manualToReview({ name: `Wallet Zero ${Date.now()}`, templateName: walletUser.templateName, phone: walletUser.recipientPhone });

        await campaigns.openStartDialog('manual');
        const dialog = campaigns.insufficientDialog;
        await expect(dialog).toBeVisible({ timeout: 15000 });
        await campaigns.printDialog(dialog, 'رصيد غير كافٍ');

        await expect(dialog).toContainText(WalletCampaignPage.MSG.insufficient);
        expect(await campaigns.dialogAmount(dialog, 'رصيد المحفظة الحالي')).toBe(0);
        expect(await campaigns.dialogAmount(dialog, 'سعر الرسالة')).toBe(WalletCampaignPage.MESSAGE_PRICE);
        await expect(campaigns.insufficientTopUpButton).toBeVisible();
        await expect(campaigns.insufficientDraftButton).toBeVisible();
        await expect(campaigns.insufficientCancelButton).toBeVisible();

        await expect(campaigns.confirmDialog).toBeHidden();
        expect(blocked, 'A campaign request was sent with zero balance').toHaveLength(0);
    });
});
