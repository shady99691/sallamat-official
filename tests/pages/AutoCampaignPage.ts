import { expect, type Locator, type Page } from '@playwright/test';
import { BasePage } from './BasePage';
import { BASE_URL } from '../utils/env';
import { ApprovedTemplatePicker } from './ApprovedTemplatePicker';

export class AutoCampaignPage extends BasePage {

    // القالب اللي بيتختار دايمًا
    static readonly DEFAULT_TEMPLATE_NAME = 'fffffffffffff';

    // ============= Locators =============
    readonly autoCampaignsLink: Locator;       // الحملات التلقائية (السيدبار)
    readonly createAutoCampaignButton: Locator; // إنشاء حملة تلقائية
    readonly nameInput: Locator;               // اسم الحملة
    readonly descriptionInput: Locator;        // وصف الحملة
    readonly optionItem: Locator;              // العنصر (p) اللي بنضغط عليه بعد الوصف
    readonly nextButton: Locator;              // التالي
    readonly activateCampaignButton: Locator;  // تفعيل الحملة

    // ============= Constructor =============
    constructor(page: Page) {
        super(page);

        this.autoCampaignsLink = page.locator("//p[contains(text(),'الحملات التلقائية')]");
        this.createAutoCampaignButton = page.locator("//span[contains(text(),'إنشاء حملة تلقائية')]");
        this.nameInput = page.locator("//input[@id='name-input']");
        this.descriptionInput = page.locator("//input[@id='description-input']");
        this.optionItem = page.locator(
            "//p[@class='duration-200 ease-in-out text-sm max-sm:text-xs font-normal transition-colors text-black group-hover:text-gray-900']"
        ).first();
        this.nextButton = page.locator("//button[contains(text(),'التالي')]");
        this.activateCampaignButton = page.locator("//button[contains(text(),'تفعيل الحملة')]");
    }

    /** عنوان القالب h3 بالاسم بالظبط */
    templateTitle(name: string): Locator {
        return this.page.locator(`//h3[normalize-space()='${name}']`).first();
    }

    /** الشيك بوكس اللي في نفس كارت القالب (أقرب أب فيه checkbox) */
    templateCheckbox(name: string): Locator {
        return this.page
            .locator(
                `//h3[normalize-space()='${name}']` +
                `/ancestor::*[.//input[@type='checkbox'] or .//*[@role='checkbox']][1]` +
                `//*[self::input[@type='checkbox'] or @role='checkbox']`
            )
            .first();
    }

    // ============= Actions =============

    /** فتح صفحة إنشاء الحملة مباشرة */
    async openCreatePage() {
        await this.page.goto(`${BASE_URL}/automated-campaigns/create-campaign`, { waitUntil: 'domcontentloaded' });
        await expect(this.nameInput).toBeVisible({ timeout: 30000 });
        await this.page.waitForLoadState('networkidle', { timeout: 10000 }).catch(() => {});
    }

    /** حقل من "الفترة الزمنية" (بعد الحدث بقد إيه) */
    delayInput(unit: 'days' | 'hours' | 'minutes'): Locator {
        return this.page.locator(`[id="first_reminder_delay.${unit}-input"]`);
    }

    /** فتح الحملات التلقائية من السيدبار */
    async openAutoCampaigns() {
        // لو إحنا جوه صفحة فرعية (زي create-campaign) التاب بيبقى selected والضغط عليه مش بيرجع لليست
        const url = this.page.url();
        if (/\/automated-campaigns\/.+/.test(url)) {
            await this.page.goto(new URL('/automated-campaigns', url).toString());
        } else if (!/\/automated-campaigns\/?(\?|$)/.test(url)) {
            // .first(): صفحة الليست فيها كمان عنوان p بنفس النص
            await expect(this.autoCampaignsLink.first()).toBeVisible({ timeout: 15000 });
            await this.autoCampaignsLink.first().click();
        }
        await expect(this.createAutoCampaignButton).toBeVisible({ timeout: 15000 });
    }

    /**
     * الضغط على إنشاء حملة تلقائية – بيرجّع الأحداث المتاحة (من API الـ automated-campaigns-events).
     * كل حدث ينفع يتربط بحملة نشطة واحدة بس ➜ لو كل الأحداث مستخدمة الـ API بيرجّع [] والحدث بيظهر فاضي.
     */
    async clickCreateAutoCampaign(): Promise<string[]> {
        await expect(this.createAutoCampaignButton).toBeVisible({ timeout: 15000 });
        const eventsResponse = this.page
            .waitForResponse((r) => /\/api\/automated-campaigns-events/.test(r.url()), { timeout: 20000 })
            .catch(() => null);
        await this.createAutoCampaignButton.click();
        const res = await eventsResponse;
        if (!res) return [];
        const body = await res.json().catch(() => ({}));
        return ((body?.data ?? []) as { name_ar?: string; name?: string }[]).map((e) => e.name_ar || e.name || '');
    }

    /** إيقاف حملة تلقائية نشطة بالاسم من صفحة الحملات التلقائية (بيحرر الحدث بتاعها) */
    async stopCampaign(name: string) {
        await this.openAutoCampaigns();
        await this.page.waitForLoadState('networkidle').catch(() => {});

        const row = this.page.locator('tr', { hasText: name }).first();
        await expect(row, `Campaign "${name}" not found in the list`).toBeVisible({ timeout: 15000 });
        const stopBtn = row.getByRole('button', { name: 'إيقاف' });
        if (!(await stopBtn.isVisible())) {
            console.log(`ℹ️  "${name}" مش نشطة – مفيش إيقاف`);
            return;
        }

        await stopBtn.click();
        // لو ظهر بوب أب تأكيد نضغط تأكيد
        const confirm = this.page
            .getByRole('alertdialog').or(this.page.getByRole('dialog'))
            .getByRole('button', { name: /إيقاف|تأكيد|نعم/ })
            .first();
        if (await confirm.isVisible({ timeout: 3000 }).catch(() => false)) await confirm.click();

        await expect(stopBtn, `Campaign "${name}" was not stopped`).toBeHidden({ timeout: 15000 });
        console.log(`⏸️  Stopped campaign: ${name}`);
    }

    /**
     * يوقف الحملات النشطة اللي التست ده عملها في رنات قديمة (اسمها "Auto Campaign <timestamp>_<n>")
     * عشان الأحداث المحجوزة ليها ترجع متاحة. مش بيلمس أي حملة تانية.
     */
    async stopLeftoverTestCampaigns(): Promise<string[]> {
        await this.openAutoCampaigns();
        await this.page.waitForLoadState('networkidle').catch(() => {});

        const rows = this.page
            .locator('tr', { hasText: /Auto Campaign \d+_\d+/ })
            .filter({ has: this.page.getByRole('button', { name: 'إيقاف' }) });
        const names = (await rows.allInnerTexts())
            .map((t) => t.match(/Auto Campaign \d+_\d+/)?.[0])
            .filter((n): n is string => !!n);

        for (const n of names) await this.stopCampaign(n);
        return names;
    }

    /** كتابة اسم الحملة */
    async fillName(name: string) {
        await expect(this.nameInput).toBeVisible({ timeout: 15000 });
        await this.nameInput.fill(name);
        await expect(this.nameInput).toHaveValue(name);
    }

    /** كتابة وصف الحملة */
    async fillDescription(description: string) {
        await expect(this.descriptionInput).toBeVisible({ timeout: 15000 });
        await this.descriptionInput.fill(description);
        await expect(this.descriptionInput).toHaveValue(description);
    }

    /** الضغط على العنصر (p) */
    async selectOption() {
        await expect(this.optionItem).toBeVisible({ timeout: 15000 });
        await this.optionItem.click();
    }

    /**
     * أسماء القوالب الظاهرة في الصفحة اللي بتفتح:
     * h3 جوه كارت فيه زر "معاينة القالب" (أقرب أب فيه الزر يكون فيه h3 واحد بس = كارت القالب)
     */
    async getVisibleTemplateNames(): Promise<string[]> {
        await this.page.waitForLoadState('networkidle').catch(() => {});
        await expect
            .poll(async () => (await this.collectTemplateNames()).length, {
                message: 'No templates found in the auto-campaign templates step',
                timeout: 20000,
            })
            .toBeGreaterThan(0);
        return this.collectTemplateNames();
    }

    private collectTemplateNames(): Promise<string[]> {
        return this.page.evaluate(() => {
            const hasPreviewBtn = (el: Element) =>
                Array.from(el.querySelectorAll('button')).some((b) => /معاينة\s*القالب/.test(b.textContent || ''));
            const names: string[] = [];
            for (const h3 of Array.from(document.querySelectorAll('h3'))) {
                let el: Element | null = h3.parentElement;
                while (el && !hasPreviewBtn(el)) el = el.parentElement;
                const text = (h3.textContent || '').replace(/\s+/g, ' ').trim();
                if (el && el.querySelectorAll('h3').length === 1 && text && (h3 as HTMLElement).offsetParent) {
                    names.push(text);
                }
            }
            return names;
        });
    }

    /** اختيار قالب عشوائي من القوالب اللي حالتها "معتمد" (بيلف على كل صفحات القوالب) */
    async selectRandomTemplate(): Promise<string> {
        await this.getVisibleTemplateNames(); // استنى خطوة القوالب تتحمل
        const name = await new ApprovedTemplatePicker(this.page).pickRandomApproved();
        return this.selectTemplate(name);
    }

    /**
     * اختيار القالب بالاسم – لو مفيش اسم: قالب معتمد عشوائي.
     * بيدوّر على الـ h3 ويضغط عليه، وبعدين يعلّم على الشيك بوكس لو مش متعلّم.
     */
    async selectTemplate(name?: string): Promise<string> {
        if (!name) return this.selectRandomTemplate();
        await this.page.waitForLoadState('networkidle').catch(() => {});

        // القوالب متقسمة صفحات – نبحث بالاسم عشان القالب يظهر حتى لو مش في الصفحة الأولى
        const searchInput = this.page.getByPlaceholder('البحث باسم القالب...');
        if (await searchInput.isVisible({ timeout: 10000 }).catch(() => false)) {
            await searchInput.fill(name);
            await this.page.waitForLoadState('networkidle').catch(() => {});
        }

        const title = this.templateTitle(name);
        try {
            await expect(title).toBeVisible({ timeout: 20000 });
        } catch {
            // نطبع القوالب الظاهرة فعلًا عشان نعرف هل القالب مش موجود ولا الخطوة نفسها غلط
            const visible = (await this.page.locator('h3').allInnerTexts().catch(() => []))
                .map((t) => t.trim())
                .filter(Boolean);
            throw new Error(
                `Template "${name}" was not found in the auto-campaign templates step.\n` +
                `URL: ${this.page.url()}\n` +
                `Search box present: ${await searchInput.isVisible().catch(() => false)}\n` +
                `Visible h3 titles (${visible.length}): ${visible.slice(0, 30).join(' | ') || '<none>'}`
            );
        }
        await title.scrollIntoViewIfNeeded();
        await title.click();

        const checkbox = this.templateCheckbox(name);
        if (await checkbox.count() > 0) {
            const isChecked = async () =>
                (await checkbox.getAttribute('aria-checked')) === 'true' ||
                (await checkbox.getAttribute('data-state')) === 'checked' ||
                (await checkbox.evaluate((el) => (el as HTMLInputElement).checked === true));

            // الضغط على الـ h3 ممكن يكون علّم عليه بالفعل
            if (!(await isChecked())) {
                await checkbox.click({ force: true });
            }
            await expect.poll(isChecked, { message: `Checkbox of "${name}" is not checked` }).toBe(true);
        } else {
            console.log(`⚠️  مفيش checkbox ظاهر في كارت "${name}" – اتعمل اختيار بالضغط على العنوان بس`);
        }

        console.log(`✅ Selected template: ${name}`);
        return name;
    }

    /** التالي */
    async clickNext() {
        await expect(this.nextButton).toBeVisible({ timeout: 15000 });
        await expect(this.nextButton).toBeEnabled({ timeout: 15000 });
        await this.nextButton.click();
        await this.page.waitForLoadState('networkidle').catch(() => {});
    }

    /** تفعيل الحملة */
    async activateCampaign() {
        await expect(this.activateCampaignButton).toBeVisible({ timeout: 15000 });
        await expect(this.activateCampaignButton).toBeEnabled({ timeout: 15000 });
        // نستنى الـ POST بتاع إنشاء الحملة يخلص – لو رحنا لصفحة تانية قبله الـ request بيتلغي والحملة متتعملش
        const created = this.page.waitForResponse(
            (r) => r.request().method() === 'POST' && /\/api\/automated-campaigns(\?|$)/.test(r.url()),
            { timeout: 60000 }
        );
        await this.activateCampaignButton.click();
        const res = await created;
        expect(res.ok(), `Creating the auto campaign failed: ${res.status()} ${await res.text().catch(() => '')}`).toBe(true);
    }

    /**
     * Flow كامل:
     * الحملات التلقائية ➜ إنشاء حملة تلقائية ➜ الاسم ➜ الوصف ➜ الحدث (p) ➜ التالي ➜
     * قالب عشوائي + الشيك بوكس ➜ (التالي لو موجود) ➜ تفعيل الحملة
     */
    async createAutoCampaign(options: {
        name?: string;
        description?: string;
        templateName?: string;
    } = {}) {
        const {
            name = `Auto Campaign ${Date.now()}_${Math.floor(Math.random() * 9999)}`,
            description = 'Automated auto-campaign description',
        } = options;

        await this.openAutoCampaigns();
        let events = await this.clickCreateAutoCampaign();

        // كل الأحداث محجوزة لحملات نشطة ➜ نوقف حملات الرنات القديمة بتاعة التست ونجرب تاني
        if (events.length === 0) {
            const stopped = await this.stopLeftoverTestCampaigns();
            console.log(`⚠️  No available events – stopped leftover test campaigns: ${stopped.join(', ') || '<none>'}`);
            events = await this.clickCreateAutoCampaign();
        }
        if (events.length === 0) {
            throw new Error(
                'No available events for a new auto campaign: every event is already used by an active campaign ' +
                '(one active campaign per event). Stop one of the active campaigns and re-run.'
            );
        }
        console.log(`📌 Available events: ${events.join(' | ')}`);

        await this.fillName(name);
        await this.fillDescription(description);
        // الحدث: "تم إنشاء عميل" ➜ التالي (القوالب في الخطوة اللي بعدها)
        await this.selectOption();
        await this.clickNext();

        // اختيار القالب + الشيك بوكس (لو مفيش templateName: قالب عشوائي من الصفحة)
        const templateName = await this.selectTemplate(options.templateName);

        // لو "تفعيل الحملة" مش ظاهر لسه، نضغط التالي كمان مرة
        if (!(await this.activateCampaignButton.isVisible()) && (await this.nextButton.isVisible())) {
            await this.clickNext();
        }
        await this.activateCampaign();

        return { name, description, templateName };
    }
}
