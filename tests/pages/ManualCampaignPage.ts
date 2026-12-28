import { expect, type Locator, type Page } from '@playwright/test';
import { BasePage } from './BasePage';
import { BASE_URL } from '../utils/env';
import { ApprovedTemplatePicker } from './ApprovedTemplatePicker';

export class ManualCampaignPage extends BasePage {
    // ============= Constants =============
    // اسم القالب اللي التست دايمًا بيختاره (لازم يطابق الاسم الظاهر في الكارت بالظبط)
    static readonly DEFAULT_TEMPLATE_NAME = 'fffffffffffff';

    // ============= Locators =============
    readonly manualCampaignsLink: Locator;
    readonly createManualCampaignButton: Locator;
    readonly campaignNameInput: Locator;
    readonly nextButton: Locator;
    readonly audienceCheckboxes: Locator;
    readonly templatePreviewButtons: Locator;
    readonly templateCards: Locator;
    readonly createCampaignButton: Locator;

    // ============= Constructor =============
    constructor(page: Page) {
        super(page);

        this.manualCampaignsLink = page.locator("//p[contains(text(),'الحملات اليدوية')]");
        this.createManualCampaignButton = page.locator("//span[contains(text(),'إنشاء حملة يدوية')]");
        this.campaignNameInput = page.locator('#name-input');
        this.nextButton = page.getByRole('button', { name: 'التالي', exact: true });

        // الجمهور: أي checkbox في الخطوة (هنختار أول واحد)
        this.audienceCheckboxes = page.getByRole('checkbox');

        // زر "معاينة القالب": بنستخدم hasText (يدور في كل النص الداخلي
        // حتى لو الزر فيه span أو أيقونة) ومعاه regex يتجاهل اختلاف المسافات
        this.templatePreviewButtons = page.locator('button', {
            hasText: /معاينة\s*القالب/,
        });

        // كارت القالب: أقرب عنصر أب للزر بيحتوي على h3
        // normalize-space(.) بدل text() علشان يشتغل مع النص المتداخل والمسافات
        this.templateCards = page.locator(
            "xpath=//button[contains(normalize-space(.),'معاينة القالب')]/ancestor::*[.//h3][1]"
        );

        // زر "إنشاء الحملة" بس (exact) - بدون "حفظ كمسودة" علشان ما يطابقش زرين
        this.createCampaignButton = page.getByRole('button', {
            name: 'إنشاء الحملة',
            exact: true,
        });
    }

    // ============= Actions =============
    /** فتح صفحة إنشاء الحملة مباشرة */
    async openCreatePage() {
        await this.page.goto(`${BASE_URL}/manual-campaigns/create-campaign`, { waitUntil: 'domcontentloaded' });
        await expect(this.campaignNameInput).toBeVisible({ timeout: 30000 });
        await this.page.waitForLoadState('networkidle', { timeout: 10000 }).catch(() => {});
    }

    /** الاسم ➜ التالي ➜ خطوة الجمهور ➜ تاب (المجموعات / أرقام محددة) */
    async openAudienceStep(name: string, tab?: 'المجموعات' | 'أرقام محددة') {
        await this.fillCampaignName(name);
        await this.clickNext();
        await expect(this.audienceCheckboxes.first()).toBeVisible({ timeout: 20000 });
        if (tab) await this.page.getByRole('button', { name: tab, exact: true }).click();
    }

    get delayInput(): Locator { return this.page.locator('#delay-input'); }
    get publishDateInput(): Locator { return this.page.locator('input[id^="publish_date"]'); }
    get saveDraftButton(): Locator { return this.page.getByRole('button', { name: 'حفظ كمسودة', exact: true }); }
    get phoneInput(): Locator { return this.page.locator('main').last().locator('input[type=tel]'); }
    get addPhoneButton(): Locator { return this.page.getByRole('button', { name: 'إضافة', exact: true }); }

    async openManualCampaigns() {
        await expect(this.manualCampaignsLink).toBeVisible();
        await this.manualCampaignsLink.click();
    }

    async clickCreateManualCampaign() {
        await expect(this.createManualCampaignButton).toBeVisible();
        await this.createManualCampaignButton.click();
    }

    async fillCampaignName(name: string) {
        // صفحة الإنشاء بتفضل skeleton لحد ما الـ APIs بتاعتها ترجع (~4-5 ثواني على dev)
        // ➜ الـ 5 ثواني الافتراضية مش كفاية
        await expect(this.campaignNameInput).toBeVisible({ timeout: 30000 });
        await this.campaignNameInput.fill(name);
    }

    async clickNext() {
        await expect(this.nextButton).toBeVisible();
        await expect(this.nextButton).toBeEnabled();
        await this.nextButton.click();
    }

    // لو مبعتش اسم: يختار أول جمهور متاح
    async selectAudience(audienceName?: string) {
        if (audienceName) {
            const byName = this.page.getByText(audienceName, { exact: true }).first();
            await expect(byName).toBeVisible({ timeout: 15000 });
            await byName.click();
            return audienceName;
        }

        const first = this.audienceCheckboxes.first();
        await expect(first).toBeAttached({ timeout: 15000 });
        await first.check({ force: true });
        return 'first available audience';
    }

    // استنى خطوة القوالب تتحمل (القوالب غالبًا بتيجي من API)
    private async waitForTemplatesStep() {
        await this.page.waitForLoadState('networkidle').catch(() => { });
        try {
            // تأكد إن أزرار المعاينة ظهرت = إحنا فعلًا في خطوة القوالب
            await expect(this.templatePreviewButtons.first()).toBeVisible({ timeout: 20000 });
        } catch (e) {
            await this.page.screenshot({ path: 'debug-template-step.png', fullPage: true });
            throw e;
        }
    }

    // يختار قالب عشوائي من القوالب اللي حالتها "معتمد" (بيلف على كل صفحات القوالب) ويرجّع اسمه
    async selectRandomTemplate(): Promise<string> {
        await this.waitForTemplatesStep();
        const name = await new ApprovedTemplatePicker(this.page).pickRandomApproved();
        return this.selectTemplate(name);
    }

    // يختار القالب بالاسم ويرجّع اسمه – لو مفيش اسم: يختار قالب معتمد عشوائي
    async selectTemplate(templateName?: string): Promise<string> {
        if (!templateName) return this.selectRandomTemplate();

        await this.waitForTemplatesStep();

        // الكارت اللي عنوانه (h3) = اسم القالب بالظبط (مش مجرد جزء منه)
        const escaped = templateName.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
        const card = this.templateCards
            .filter({
                has: this.page.locator('h3', { hasText: new RegExp(`^\\s*${escaped}\\s*$`) }),
            })
            .first();

        await expect(
            card,
            `Template "${templateName}" was not found in the templates list`
        ).toBeVisible({ timeout: 15000 });

        // لو القالب بعيد في الليست، اسحب لحد ما يظهر
        await card.scrollIntoViewIfNeeded();

        const name = (await card.locator('h3').first().innerText()).trim();

        // اختيار القالب (لو في زر "اختيار" جوه الكارت بدّل السطر ده بالضغط عليه)
        await card.locator('h3').first().click();

        return name;
    }

    async clickCreateCampaign() {
        await expect(this.createCampaignButton).toBeVisible({ timeout: 20000 });
        await expect(this.createCampaignButton).toBeEnabled();
        await this.createCampaignButton.click();
    }

    // ============= Assertions =============
    async expectCampaignNameVisible() {
        await expect(this.campaignNameInput).toBeVisible();
    }

    async expectCreateCampaignVisible() {
        await expect(this.createCampaignButton).toBeVisible({ timeout: 20000 });
    }
}