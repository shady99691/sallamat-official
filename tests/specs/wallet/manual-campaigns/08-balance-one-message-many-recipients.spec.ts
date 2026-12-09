import { test, expect, walletUser } from '../../../fixtures/wallet.fixture';
import { WalletCampaignPage } from '../../../pages/WalletCampaignPage';

/** رصيد = سعر رسالة واحدة بالظبط */
const ONE_MESSAGE = WalletCampaignPage.MESSAGE_PRICE.toFixed(2);

// ============================================================
//  حملة يدوية – الرصيد = سعر رسالة واحدة (50.00 ج.م) مع أكتر من مستلم ("تحديد الكل")
//  🧪 الرصيد محاكاة (رد /api/wallet/show بس)
//  المتوقع (UC-3 + القاعدة الذهبية 3): "البدء يحتاج رسالة واحدة بس، مش التكلفة الإجمالية"
//           ➜ نافذة "تأكيد التشغيل"، والباقي يبقى "مؤجلة" لما الرصيد يخلص
//  🐞 Bug: بتظهر "رصيد غير كافٍ" لأن الرصيد أقل من التكلفة الإجمالية (المستلمين × سعر الرسالة).
//  التيست بيقع (Failed) طول ما الـ Bug موجود، ولما يتصلح هيعدّي لوحده.
// ============================================================
test.describe('Wallet Manual Campaign – Balance boundary', () => {

    test('balance for one message is enough to start a multi-recipient campaign', { tag: '@bug' }, async ({ campaigns }) => {
        test.info().annotations.push({ type: 'bug', description: 'Start is blocked when balance < total estimated cost; the PDF requires only one message price' });

        await campaigns.blockRealCampaignSend();
        await campaigns.simulateBalance(ONE_MESSAGE);
        await campaigns.manualToReview({ name: `Wallet ${ONE_MESSAGE} Many ${Date.now()}`, templateName: walletUser.templateName, allAudience: true });
        expect(await campaigns.getReviewRecipients()).toBeGreaterThan(1);

        await campaigns.openStartDialog('manual');
        await expect(campaigns.confirmDialog.or(campaigns.insufficientDialog).first()).toBeVisible({ timeout: 15000 });
        await expect(campaigns.insufficientDialog, 'Got "رصيد غير كافٍ" although the balance covers one message').toBeHidden();
        await expect(campaigns.confirmDialog).toBeVisible();
    });
});
