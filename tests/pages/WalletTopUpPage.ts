import { expect, type Locator, type Page } from '@playwright/test';
import { BasePage } from './BasePage';
import { WALLET_BASE_URL } from '../utils/env';

/**
 * صفحة شحن المحفظة (/wallet/top-up):
 * - "مبلغ الشحن" (#amount-input – بيقبل أرقام بكسور عشرية) + رسالة الخطأ تحته
 * - "ملخص الشحن": مبلغ الشحن / العملة (جنيه مصري) / الرصيد المضاف إلى المحفظة
 * - "متابعة للدفع" (مقفول لحد ما المبلغ يبقى صح) ➜ POST /api/wallet/top-up {"amount": 10} ➜ بوابة دفع Shopify
 * - "إلغاء" ➜ يرجع لـ /wallet
 *
 * ⚠️ التستات مش بتدوس "متابعة للدفع" بجد (ده بيعمل عملية شحن حقيقية).
 *    لو محتاجين نضغطه، الـ fixture بيمنع الـ request قبل ما يوصل للسيرفر (blockTopUpRequests).
 */
export class WalletTopUpPage extends BasePage {

    static readonly URL = `${WALLET_BASE_URL}/wallet/top-up`;
    static readonly API = '/api/wallet/top-up';

    /** الرسايل الموثقة في الـ PDF (UC-1) */
    static readonly MSG = {
        empty: 'يرجى إدخال مبلغ الشحن.',
        invalid: 'يرجى إدخال مبلغ شحن صحيح.',
        limits: 'يرجى إدخال مبلغ صحيح ضمن حدود الشحن المسموح بها',
        startFailed: 'تعذر بدء عملية الدفع. يرجى المحاولة مرة أخرى.',
    } as const;

    // ============= Locators =============
    readonly title: Locator;              // شحن المحفظة
    readonly amountInput: Locator;        // مبلغ الشحن
    readonly continueButton: Locator;     // متابعة للدفع
    readonly cancelButton: Locator;       // إلغاء
    readonly summaryAmount: Locator;      // ملخص الشحن ➜ مبلغ الشحن
    readonly summaryCurrency: Locator;    // ملخص الشحن ➜ العملة
    readonly summaryAdded: Locator;       // الرصيد المضاف إلى المحفظة (input readonly – القيمة في value)

    constructor(page: Page) {
        super(page);
        const main = page.locator('main').last();
        this.title = main.getByText('شحن المحفظة', { exact: true }).first();
        this.amountInput = page.locator('#amount-input');
        this.continueButton = page.getByRole('button', { name: 'متابعة للدفع' });
        this.cancelButton = main.getByRole('button', { name: 'إلغاء', exact: true });
        // الملخص: <dt>مبلغ الشحن</dt><dd>10.55</dd> ... والرصيد المضاف = input readonly (#top-up-credited)
        const summaryValue = (label: string) =>
            main.locator(`xpath=.//dt[normalize-space()='${label}']/following-sibling::dd[1]`);
        this.summaryAmount = summaryValue('مبلغ الشحن');
        this.summaryCurrency = summaryValue('العملة');
        this.summaryAdded = page.locator('#top-up-credited');
    }

    /** رسالة خطأ بنص معين (بنبحث بالنص – مش بالكلاس) */
    message(text: string): Locator {
        return this.page.getByText(text, { exact: false }).first();
    }

    // ============= Actions =============

    async open() {
        await this.page.goto(WalletTopUpPage.URL, { waitUntil: 'domcontentloaded' });
        await expect(this.amountInput).toBeVisible({ timeout: 20000 });
    }

    /** يكتب المبلغ حرف حرف (زي المستخدم) وبعدين يطلع من الحقل */
    async enterAmount(value: string) {
        await this.amountInput.fill('');
        if (value) await this.amountInput.pressSequentially(value);
        await this.amountInput.blur();
        console.log(`💵 Top-up amount: "${value}" ➜ input "${await this.amountInput.inputValue()}"`);
    }

    // ============= Assertions =============

    /** المبلغ اتقبل: مفيش رسالة "صحيح"، و"متابعة للدفع" مفتوح */
    async expectAccepted() {
        await expect(this.message(WalletTopUpPage.MSG.invalid)).toBeHidden();
        await expect(this.continueButton).toBeEnabled({ timeout: 5000 });
    }

    /** المبلغ اترفض: الرسالة ظاهرة و"متابعة للدفع" مقفول */
    async expectRejected(message: string) {
        await expect(this.message(message), `Expected message "${message}"`).toBeVisible({ timeout: 5000 });
        await expect(this.continueButton).toBeDisabled();
    }
}
