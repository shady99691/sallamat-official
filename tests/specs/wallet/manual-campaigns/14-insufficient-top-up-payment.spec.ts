import { test, expect, walletUser } from '../../../fixtures/wallet.fixture';
import { parseAmount } from '../../../pages/WalletPage';
import { WalletTransactionsPage } from '../../../pages/WalletTransactionsPage';
import { WalletTopUpPage } from '../../../pages/WalletTopUpPage';
import { WalletCampaignPage } from '../../../pages/WalletCampaignPage';

// ============================================================
//  حملة يدوية – مفيش فلوس ➜ نافذة "رصيد غير كافٍ" ➜ شحن المحفظة ➜ عملية شحن حقيقية
//  Flow: أرقام محددة (الرقم بتاعنا) ➜ القالب MESSGAE ➜ إنشاء الحملة ➜ "رصيد غير كافٍ"
//        ➜ شحن المحفظة ➜ مبلغ = سعر رسالة واحدة ➜ متابعة للدفع
//  المتوقع (UC-1 / UC-3 A1):
//   - POST /api/wallet/top-up بالمبلغ ➜ 201
//   - تحويل لصفحة موافقة الدفع في Shopify (ApplicationCharge/confirm_application_charge)
//   - معاملة شحن جديدة بالمبلغ في سجل المعاملات "قيد المعالجة" ومصدر الدفع Shopify (لسه متدفعتش)
//   - مفيش حملة اتعملت
//  🧪 الرصيد صفر محاكاة (عشان النافذة تظهر) – الشحن نفسه حقيقي
//  ⚠️ التيست بيقف عند صفحة Shopify ومش بيأكد الدفع ➜ مفيش فلوس بتتصرف،
//     بس كل رن بيسيب معاملة شحن "قيد المعالجة" في السجل
// ============================================================
test.describe('Wallet Manual Campaign – Insufficient balance', () => {
    test.use({ allowRealTopUp: true });

    test('top-up from the insufficient balance dialog starts a real payment', { tag: '@payment' }, async ({ campaigns, page }) => {
        const amount = WalletCampaignPage.MESSAGE_PRICE;
        const blocked = await campaigns.blockRealCampaignSend();
        const startedAt = Date.now() - 60_000;   // هامش دقيقة لفرق الساعة مع السيرفر

        await campaigns.simulateBalance('0.00');
        const name = `Wallet Zero Pay ${Date.now()}`;
        await campaigns.manualToReview({ name, templateName: walletUser.templateName, phone: walletUser.recipientPhone });

        await campaigns.openStartDialog('manual');
        await expect(campaigns.insufficientDialog).toBeVisible({ timeout: 15000 });
        expect(await campaigns.dialogAmount(campaigns.insufficientDialog, 'سعر الرسالة')).toBe(amount);
        await campaigns.insufficientTopUpButton.click();

        // صفحة الشحن ➜ المبلغ ➜ الملخص
        const topUp = new WalletTopUpPage(page);
        await expect(page).toHaveURL(new RegExp(WalletTopUpPage.URL.replace(/[.?]/g, '\\$&')), { timeout: 15000 });
        await topUp.enterAmount(String(amount));
        expect(parseAmount(await topUp.summaryAdded.inputValue()), 'Added balance in the summary').toBe(amount);

        // متابعة للدفع ➜ عملية شحن حقيقية
        const request = page.waitForRequest((r) => r.url().includes(WalletTopUpPage.API) && r.method() === 'POST');
        const response = page.waitForResponse((r) => r.url().includes(WalletTopUpPage.API) && r.request().method() === 'POST');
        await topUp.continueButton.click();
        expect(JSON.parse((await request).postData() ?? '{}')).toEqual({ amount });
        expect((await response).ok(), 'Top-up request failed').toBe(true);   // 201 Created

        await page.waitForURL(/shopify\.com/, { timeout: 30000 });
        console.log(`💳 Redirected to: ${page.url()}`);
        await expect(page, 'Not redirected to the Shopify payment confirmation').toHaveURL(/admin\.shopify\.com\/.*ApplicationCharge\/confirm_application_charge|accounts\.shopify\.com|admin\.shopify\.com\/login/);

        // نرجع لسجل المعاملات ➜ معاملة شحن جديدة بالمبلغ "قيد المعالجة" (Shopify)
        // ملحوظة: الشحن المعلّق بيظهر في سجل المعاملات بس، مش في "آخر المعاملات" في صفحة المحفظة
        await page.unroute(/\/api\/wallet\/show/);
        const list = await new WalletTransactionsPage(page).open();
        const added = list.transactions.filter((t) =>
            t.kind === 'topup' && Number(t.amount) === amount && new Date(t.created_at).getTime() >= startedAt);
        console.log(`🧾 New top-ups: ${JSON.stringify(added)}`);
        expect(added, `No new ${amount} EGP top-up in the transactions log after "متابعة للدفع"`).toHaveLength(1);
        expect(added[0].status).toBe('pending');
        expect(added[0].topup?.provider ?? '').toMatch(/shopify/i);

        // مفيش حملة اتعملت
        expect(blocked, 'A real campaign request was sent').toHaveLength(0);
        await page.goto(WalletCampaignPage.MANUAL_URL, { waitUntil: 'domcontentloaded' });
        await page.waitForLoadState('networkidle').catch(() => {});
        await expect(campaigns.manualRow(name)).toBeHidden();
    });
});
