import { test, expect, walletUser } from '../../../fixtures/wallet.fixture';
import { WalletCampaignPage } from '../../../pages/WalletCampaignPage';

// ============================================================
//  حملة يدوية – Auto-save عند "شحن المحفظة" (UC-3 A2)
//  🧪 الرصيد صفر محاكاة
//  Flow: رصيد غير كافٍ ➜ شحن المحفظة (من غير دفع)
//  المتوقع: بيانات الفورم بتتحفظ تلقائيًا (اسم الحملة + العملاء + القالب)
//           والـ Auto-save مش بيعمل حملة مسودة في الليست
//  (الحفظ بيبقى في sessionStorage – والرجوع للفورم بيكون من نافذة "نتيجة الشحن" بعد الدفع)
// ============================================================
test.describe('Wallet Manual Campaign – Insufficient balance', () => {

    test('going to top-up auto-saves the form without creating a draft', async ({ campaigns, page }) => {
        const blocked = await campaigns.blockRealCampaignSend();
        await campaigns.simulateBalance('0.00');
        const name = `Wallet AutoSave ${Date.now()}`;
        await campaigns.manualToReview({ name, templateName: walletUser.templateName, phone: walletUser.recipientPhone });

        await campaigns.openStartDialog('manual');
        await expect(campaigns.insufficientDialog).toBeVisible({ timeout: 15000 });
        await campaigns.insufficientTopUpButton.click();
        await expect(page).toHaveURL(/\/wallet\/top-up/, { timeout: 15000 });

        const saved = await page.evaluate(() =>
            Object.entries(sessionStorage).find(([k]) => /manual_campaign/.test(k))?.[1] ?? '');
        console.log(`💾 Auto-saved form: ${saved}`);
        expect(saved, 'Campaign form was not auto-saved').toContain(`"name":"${name}"`);
        const form = JSON.parse(saved);
        // الجمهور = أرقام محددة ➜ الرقم بيتحفظ في phone_numbers
        expect(form.phone_numbers ?? []).toContain(walletUser.recipientPhone);
        expect(form.recipients_count).toBe(1);
        expect(form.msg_template_id).toBeTruthy();

        // الـ Auto-save مش بيعمل مسودة ولا بيبعت حاجة
        expect(blocked).toHaveLength(0);
        await page.goto(WalletCampaignPage.MANUAL_URL, { waitUntil: 'domcontentloaded' });
        await page.waitForLoadState('networkidle').catch(() => {});
        await expect(campaigns.manualRow(name)).toBeHidden();
    });
});
