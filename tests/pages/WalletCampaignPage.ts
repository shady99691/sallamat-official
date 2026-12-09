import { expect, type Locator, type Page, type Route } from '@playwright/test';
import { BasePage } from './BasePage';
import { ManualCampaignPage } from './ManualCampaignPage';
import { AutoCampaignPage } from './AutoCampaignPage';
import { parseAmount } from './WalletPage';
import { WALLET_BASE_URL } from '../utils/env';

/**
 * الحملات في أكونت المحفظة (الحملات بقت بفلوس – UC-3):
 *
 * - نافذة "تأكيد التشغيل" بتظهر بعد "إنشاء الحملة" (يدوية) أو "تفعيل الحملة" (تلقائية):
 *     يدوية:   رصيد المحفظة الحالي / عدد المستلمين / سعر الرسالة / التكلفة الإجمالية المتوقعة + "التكلفة الإجمالية تقديرية..."
 *     تلقائية: سعر الرسالة / رصيد المحفظة الحالي + "لضمان استمرار تشغيل حملاتك دون توقف..."
 *     أزرار: إلغاء / بدء الحملة
 * - نافذة "رصيد غير كافٍ" (الرصيد أقل من سعر رسالة):
 *     رصيد المحفظة الحالي / سعر الرسالة / التكلفة التقديرية للحملة
 *     أزرار: شحن المحفظة / حفظ كمسودة / إلغاء
 *
 * الإنشاء ➜ POST /api/campaign  (المسودة: نفس الـ request + "save_as_draft": true)
 * الحذف   ➜ DELETE /api/campaign/<id>  (من زرار "حذف" في صف الحملة ➜ "تأكيد الحذف")
 */
export class WalletCampaignPage extends BasePage {

    static readonly MANUAL_URL = `${WALLET_BASE_URL}/manual-campaigns`;
    static readonly MANUAL_CREATE_URL = `${WALLET_BASE_URL}/manual-campaigns/create-campaign`;
    static readonly AUTO_URL = `${WALLET_BASE_URL}/automated-campaigns`;
    static readonly CAMPAIGN_API = /\/api\/campaign(\?|$|\/)/;

    /** سعر الرسالة في أكونت المحفظة على dev (ج.م) – كل الأرقام في التستات بتتحسب منه */
    static readonly MESSAGE_PRICE = 50;

    /** النصوص الموثقة في الـ PDF (UC-3) */
    static readonly MSG = {
        estimateNote: 'التكلفة الإجمالية تقديرية',
        autoWarning: 'لضمان استمرار تشغيل حملاتك دون توقف يجب توفر رصيد يسمح باستمرار إرسال الرسائل.',
        insufficient: 'رصيد محفظتك غير كافٍ لبدء الحملة.',
        draftSaved: 'تم حفظ الحملة كمسودة',
    } as const;

    readonly manual: ManualCampaignPage;
    readonly auto: AutoCampaignPage;

    // ============= Locators =============
    readonly confirmDialog: Locator;          // تأكيد التشغيل
    readonly confirmStartButton: Locator;     // بدء الحملة
    readonly confirmCancelButton: Locator;    // إلغاء

    readonly insufficientDialog: Locator;     // رصيد غير كافٍ
    readonly insufficientTopUpButton: Locator;   // شحن المحفظة
    readonly insufficientDraftButton: Locator;   // حفظ كمسودة
    readonly insufficientCancelButton: Locator;  // إلغاء

    readonly wizardDraftButton: Locator;      // حفظ كمسودة (فوق في الفورم)
    readonly reviewStepTitle: Locator;        // مراجعة الحملة قبل الإنشاء
    readonly toast: Locator;                  // رسالة النجاح / الخطأ اللي بتظهر فوق

    /** الحملات اللي التيست عملها ➜ الـ fixture بيحذفها في الآخر */
    readonly createdCampaigns = new Set<string>();
    /** الحملات التلقائية اللي اتفعلت ➜ الـ fixture بيوقفها في الآخر */
    readonly activatedAutoCampaigns = new Set<string>();

    constructor(page: Page) {
        super(page);
        this.manual = new ManualCampaignPage(page);
        this.auto = new AutoCampaignPage(page);

        const dialog = (title: string) =>
            page.locator('[role=dialog],[role=alertdialog]').filter({ hasText: title }).last();

        this.confirmDialog = dialog('تأكيد التشغيل');
        this.confirmStartButton = this.confirmDialog.getByRole('button', { name: 'بدء الحملة' });
        this.confirmCancelButton = this.confirmDialog.getByRole('button', { name: 'إلغاء' });

        this.insufficientDialog = dialog('رصيد غير كافٍ');
        this.insufficientTopUpButton = this.insufficientDialog.getByRole('button', { name: 'شحن المحفظة' });
        this.insufficientDraftButton = this.insufficientDialog.getByRole('button', { name: 'حفظ كمسودة' });
        this.insufficientCancelButton = this.insufficientDialog.getByRole('button', { name: 'إلغاء' });

        this.wizardDraftButton = page.locator('main').last().getByRole('button', { name: 'حفظ كمسودة' });
        this.reviewStepTitle = page.getByText('مراجعة الحملة قبل الإنشاء');
        this.toast = page.locator('.ant-message-notice, [data-sonner-toast]').last();
    }

    /** القيمة المكتوبة في السطر اللي بعد العنوان جوه النافذة – مثلًا dialogText(confirmDialog, 'سعر الرسالة') ➜ "⁦50.00⁩ ج.م" */
    async dialogText(dialog: Locator, label: string): Promise<string> {
        const lines = (await dialog.innerText()).split('\n').map((l) => l.trim()).filter(Boolean);
        const i = lines.indexOf(label);
        if (i < 0 || i + 1 >= lines.length) throw new Error(`"${label}" not found in dialog:\n${lines.join('\n')}`);
        return lines[i + 1];
    }

    /** نفس dialogText بس كرقم (ج.م أو عدد) */
    async dialogAmount(dialog: Locator, label: string): Promise<number> {
        return parseAmount(await this.dialogText(dialog, label));
    }

    /** يطبع محتوى النافذة في التيرمنال */
    async printDialog(dialog: Locator, title: string) {
        console.log(`\n🪟 ${title}\n${(await dialog.innerText()).replace(/[⁦-⁩]/g, '')}`);
    }

    // ============= Manual flow =============

    /**
     * الحملة اليدوية لحد خطوة المراجعة (من غير إنشاء):
     * الاسم ➜ التالي ➜ الجمهور ➜ التالي ➜ القالب ➜ التالي
     * phone:       "أرقام محددة" ➜ الرقم ده بس (الحملة بتتبعت عليه هو بس)
     * allAudience: "كل العملاء" ➜ "تحديد الكل" (للحالات اللي محتاجة أكتر من مستلم – بتتمنع ومش بتتبعت)
     * من غير الاتنين: أول عميل في الليست
     */
    async manualToReview(options: { name: string; templateName: string; phone?: string; allAudience?: boolean }) {
        await this.page.goto(WalletCampaignPage.MANUAL_CREATE_URL, { waitUntil: 'domcontentloaded' });
        await this.manual.fillCampaignName(options.name);
        await this.manual.clickNext();
        if (options.phone) {
            await this.selectSpecificNumbers([options.phone]);
        } else if (options.allAudience) {
            // نستنى قائمة العملاء تتحمل الأول، وبعدين "تحديد الكل" لحد ما العدد يبقى أكتر من 1
            const selectAll = this.page.getByText('تحديد الكل', { exact: true });
            await expect(selectAll).toBeVisible({ timeout: 15000 });
            await expect(this.manual.audienceCheckboxes.nth(1)).toBeAttached({ timeout: 15000 });
            const target = this.page.locator(`xpath=//*[normalize-space(text())='عدد المستلمين المستهدفين']/following-sibling::*[1]`).first();
            await expect(async () => {
                if (Number((await target.innerText().catch(() => '0')).trim()) <= 1) await selectAll.click();
                expect(Number((await target.innerText()).trim())).toBeGreaterThan(1);
            }).toPass({ timeout: 20000 });
        } else {
            await this.manual.selectAudience();
        }
        await this.manual.clickNext();
        await this.manual.selectTemplate(options.templateName);
        await this.manual.clickNext();
        await expect(this.reviewStepTitle).toBeVisible({ timeout: 15000 });
        console.log(`📝 Manual campaign "${options.name}" ➜ review step`);
    }

    /**
     * خطوة الجمهور ➜ "أرقام محددة" ➜ "إضافة رقم يدويًا" ➜ إضافة
     * الرقم بيتكتب بكود الدولة (+20...) وكود الدولة بيتغير لوحده ➜ بيظهر في "الأرقام المختاره"
     * وبعد الإضافة: "عدد المستلمين المستهدفين" = عدد الأرقام
     */
    async selectSpecificNumbers(phones: string[]) {
        await this.page.getByRole('button', { name: 'أرقام محددة', exact: true }).click();
        const phoneInput = this.page.locator('main').last().locator('input[type=tel]');
        const addButton = this.page.getByRole('button', { name: 'إضافة', exact: true });
        await expect(phoneInput).toBeVisible({ timeout: 15000 });
        for (const phone of phones) {
            await phoneInput.fill('');
            await phoneInput.pressSequentially(phone, { delay: 30 });
            await addButton.click();
            await expect(this.page.getByText(phone, { exact: true }).first(), `Number ${phone} wasn't added`).toBeVisible({ timeout: 10000 });
        }
        const target = this.page.locator(`xpath=//*[normalize-space(text())='عدد المستلمين المستهدفين']/following-sibling::*[1]`).first();
        await expect(target).toHaveText(String(phones.length));
        console.log(`📱 Specific numbers: ${phones.join(', ')}`);
    }

    /**
     * "إنشاء الحملة" (يدوية) أو "تفعيل الحملة" (تلقائية) ➜ بيستنى نافذة "تأكيد التشغيل" أو "رصيد غير كافٍ".
     * لو الضغطة اتاخدت قبل ما الصفحة تجهز ومفيش نافذة ظهرت بنضغط تاني.
     */
    async openStartDialog(type: 'manual' | 'auto') {
        const button = type === 'manual' ? this.manual.createCampaignButton : this.auto.activateCampaignButton;
        const anyDialog = this.confirmDialog.or(this.insufficientDialog).first();
        await expect(button).toBeEnabled({ timeout: 20000 });
        await expect(async () => {
            if (!(await anyDialog.isVisible())) await button.click();
            await expect(anyDialog).toBeVisible({ timeout: 5000 });
        }).toPass({ timeout: 30000 });
    }

    /** عدد المستلمين المكتوب في خطوة المراجعة */
    async getReviewRecipients(): Promise<number> {
        const value = this.page.locator(`xpath=//*[normalize-space(text())='عدد المستلمين']/following-sibling::*[1]`).last();
        return Number((await value.innerText()).trim());
    }

    // ============= Auto flow =============

    /**
     * الحملة التلقائية لحد خطوة المراجعة (من غير تفعيل):
     * الحملات التلقائية ➜ إنشاء ➜ الاسم ➜ الوصف ➜ أول حدث متاح ➜ التالي ➜ القالب ➜ (التالي)
     */
    async autoToReview(options: { name: string; templateName: string }) {
        await this.page.goto(WalletCampaignPage.AUTO_URL, { waitUntil: 'domcontentloaded' });
        const events = await this.auto.clickCreateAutoCampaign();
        expect(events.length, 'No free event for a new auto campaign (every event already has an active campaign)').toBeGreaterThan(0);
        await this.auto.fillName(options.name);
        await this.auto.fillDescription('Wallet automation test');
        await this.auto.selectOption();
        await this.auto.clickNext();
        // القوالب بتعمل re-render بعد البحث ➜ لو الكارت اتشال من الـ DOM نجرب تاني
        await this.auto.selectTemplate(options.templateName).catch(async () => {
            await this.page.waitForTimeout(2000);
            await this.auto.selectTemplate(options.templateName);
        });
        if (!(await this.auto.activateCampaignButton.isVisible()) && (await this.auto.nextButton.isVisible())) {
            await this.auto.clickNext();
        }
        await expect(this.auto.activateCampaignButton).toBeVisible({ timeout: 15000 });
        console.log(`📝 Auto campaign "${options.name}" ➜ review step`);
    }

    // ============= Campaigns list =============

    /** صف الحملة اليدوية بالاسم */
    manualRow(name: string): Locator {
        return this.page.locator('table tbody tr', { hasText: name }).first();
    }

    /** حالة الحملة اليدوية في الليست (العمود الخامس) */
    async getManualStatus(name: string): Promise<string> {
        await this.page.goto(WalletCampaignPage.MANUAL_URL, { waitUntil: 'domcontentloaded' });
        const row = this.manualRow(name);
        await expect(row, `Campaign "${name}" not found in the manual campaigns list`).toBeVisible({ timeout: 20000 });
        return (await row.locator('td:nth-child(5)').innerText()).trim();
    }

    /** حذف حملة يدوية بالاسم (زرار "حذف" ➜ "تأكيد الحذف") */
    async deleteManualCampaign(name: string) {
        await this.page.goto(WalletCampaignPage.MANUAL_URL, { waitUntil: 'domcontentloaded' });
        const row = this.manualRow(name);
        await expect(row, `Campaign "${name}" not found in the list`).toBeVisible({ timeout: 20000 });
        await row.getByRole('button', { name: 'حذف' }).click();
        const dialog = this.page.locator('[role=dialog],[role=alertdialog]').filter({ hasText: 'حذف' }).last();
        const deleted = this.page.waitForResponse(
            (r) => /\/api\/campaign\/\d+/.test(r.url()) && r.request().method() === 'DELETE',
            { timeout: 20000 },
        );
        await dialog.getByRole('button', { name: 'تأكيد الحذف' }).click();
        expect((await deleted).status(), `Couldn't delete campaign "${name}"`).toBe(200);
        await expect(row).toBeHidden({ timeout: 15000 });
        console.log(`🗑️  Deleted campaign: ${name}`);
    }

    // ============= Network guards =============

    /**
     * أمان: أي إنشاء حملة حقيقي (POST /api/campaign من غير save_as_draft) بيتمنع قبل ما يوصل للسيرفر
     * ➜ التيست مستحيل يبعت رسايل أو يخصم فلوس بالغلط. بيرجّع قائمة الـ requests اللي اتمنعت.
     */
    async blockRealCampaignSend(): Promise<string[]> {
        const blocked: string[] = [];
        await this.page.route(WalletCampaignPage.CAMPAIGN_API, async (route: Route) => {
            const req = route.request();
            const body = req.postData() ?? '';
            if (req.method() === 'POST' && !body.includes('"save_as_draft":true')) {
                blocked.push(body);
                console.log(`🛑 Blocked real campaign send: ${body}`);
                return route.fulfill({ status: 500, contentType: 'application/json', body: '{"message":"blocked by test"}' });
            }
            return route.fallback();
        });
        // تفعيل الحملات التلقائية
        await this.page.route(/\/api\/automated-campaigns(\?|$|\/)/, async (route: Route) => {
            const req = route.request();
            if (req.method() === 'POST' || req.method() === 'PUT' || req.method() === 'PATCH') {
                blocked.push(req.postData() ?? '');
                console.log(`🛑 Blocked auto campaign activation: ${req.url()}`);
                return route.fulfill({ status: 500, contentType: 'application/json', body: '{"message":"blocked by test"}' });
            }
            return route.fallback();
        });
        return blocked;
    }

    /**
     * رصيد صفر (محاكاة): بيعدّل Response الـ /api/wallet/show بس (الرصيد الحقيقي مش بيتغير)
     * عشان نشوف سلوك الصفحة لما الرصيد مش كافي من غير ما نصرف الـ 500 ج.م
     */
    async simulateBalance(balance: string) {
        await this.page.route(/\/api\/wallet\/show/, async (route: Route) => {
            const res = await route.fetch();
            const json = await res.json();
            json.data.available_balance = balance;
            json.data.is_low_balance = Number(balance) < WalletCampaignPage.MESSAGE_PRICE;
            await route.fulfill({ response: res, json });
        });
        console.log(`🧪 Simulated wallet balance = ${balance} ج.م (wallet/show response only)`);
    }
}
