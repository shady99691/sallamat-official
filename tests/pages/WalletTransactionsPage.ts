import { expect, type Locator, type Page, type Response } from '@playwright/test';
import { BasePage } from './BasePage';
import { parseAmount, type WalletTransaction } from './WalletPage';
import { WALLET_BASE_URL } from '../utils/env';
import { printTable } from '../utils/printTable';

/** أسماء الفلاتر زي ما هي مكتوبة فوق كل فلتر في الصفحة */
export type TxFilterLabel =
    | 'الفترة الزمنية'
    | 'ترتيب حسب'
    | 'اتجاه الترتيب'
    | 'نوع المعاملة'
    | 'نوع الحملة'
    | 'تصفية الحالة';

/** كارت معاملة زي ما بيظهر في الصفحة */
export type TxCard = {
    title: string;       // شحن المحفظة / خصم حملة
    subtitle: string;    // مصدر الدفع: Shopify / ...
    status: string;      // ناجحة / قيد المراجعة / ...
    createdAt: string;   // 08/12/2026 · 11:11
    updatedAt: string;   // 08/12/2026 · 11:12
    reference: string;   // مرجع الدفع (للشحن)
    amount: string;      // ⁦+500.00⁩ ج.م
    text: string;        // نص الكارت كله
};

/** سجل المعاملات زي ما بيرجع من GET /api/wallet/transactions */
export type TxList = {
    currency: string;
    summary: { total_topups: string; total_deductions: string };
    transactions: WalletTransaction[];
    pagination: { total_items: number; count_items: number; per_page: number; total_pages: number; current_page: number };
};

/**
 * صفحة سجل المعاملات (/wallet/transactions):
 * - كارتين فوق: إجمالي الشحن / إجمالي الخصومات
 * - البحث (باسم الحملة أو مرجع الدفع) ➜ filter[search]=<text>
 * - الفلاتر (popover زي صفحات الحملات):
 *     الفترة الزمنية ➜ filter[from_date] / filter[to_date] (YYYY-MM-DD)
 *     ترتيب حسب      ➜ sort=updated_at / created_at
 *     اتجاه الترتيب  ➜ "-" قبل الـ sort = من الأحدث للأقدم
 *     نوع المعاملة   ➜ filter[type]=topup / campaign_deduction
 *     نوع الحملة     ➜ filter[campaign_type]=manual / auto
 *     تصفية الحالة   ➜ filter[status]=pending / success / failed / cancelled ...
 *   الافتراضي: sort=-updated_at (آخر تحديث، من الأحدث للأقدم)
 * - الكروت: <article> لكل معاملة
 * - "لا توجد نتائج مطابقة" لما البحث / الفلاتر مفيهاش نتايج
 */
export class WalletTransactionsPage extends BasePage {

    static readonly URL = `${WALLET_BASE_URL}/wallet/transactions`;
    static readonly API = '/api/wallet/transactions';

    /** النصوص الموثقة في الـ PDF (UC-2) */
    static readonly MSG = {
        noMatch: 'لا توجد نتائج مطابقة',
        noTransactions: 'لا توجد معاملات مسجلة',
    } as const;

    // ============= Locators =============
    readonly title: Locator;             // سجل المعاملات
    readonly searchInput: Locator;       // ابحث باسم الحملة أو مرجع الدفع
    readonly openPopover: Locator;
    readonly cards: Locator;             // كروت المعاملات
    readonly noMatch: Locator;           // لا توجد نتائج مطابقة
    readonly noTransactions: Locator;    // لا توجد معاملات مسجلة
    readonly clearAllButton: Locator;    // مسح الكل

    /** أول Response لما الصفحة اتفتحت */
    initialResponse?: Response;

    constructor(page: Page) {
        super(page);
        const main = page.locator('main').last();
        this.title = main.getByText('سجل المعاملات', { exact: true }).first();
        this.searchInput = page.locator("input[placeholder='ابحث باسم الحملة أو مرجع الدفع']");
        this.openPopover = page.locator("[data-slot='popover-content'][data-state='open']");
        this.cards = main.locator('article');
        this.noMatch = main.getByText(WalletTransactionsPage.MSG.noMatch);
        this.noTransactions = main.getByText(WalletTransactionsPage.MSG.noTransactions);
        this.clearAllButton = main.getByRole('button', { name: 'مسح الكل' });
    }

    /** زرار الفلتر (نسخة الديسكتوب – فيه نسخة موبايل مخفية بنتجاهلها) */
    filterTrigger(label: TxFilterLabel): Locator {
        return this.page.locator(
            `xpath=//*[(self::p or self::span) and normalize-space(text())='${label}' and contains(@class,'md:block')]` +
            `/following-sibling::div[not(contains(@class,'md:hidden'))]//button[@data-slot='popover-trigger']`
        ).first();
    }

    /** اختيار من جوه البوب أب المفتوح بالنص بالظبط */
    popoverOption(text: string): Locator {
        return this.openPopover.locator(`xpath=.//span[normalize-space()='${text}']/..`).first();
    }

    /** الكارت الإجمالي فوق (إجمالي الشحن / إجمالي الخصومات) */
    totalValue(label: 'إجمالي الشحن' | 'إجمالي الخصومات'): Locator {
        return this.page.locator('main').last()
            .locator(`xpath=.//*[normalize-space(text())='${label}']/ancestor::div[contains(.,'ج.م')][1]`);
    }

    // ============= Navigation =============

    /** يفتح الصفحة من غير أي فلاتر ويستنى أول Response */
    async open(): Promise<TxList> {
        const loaded = this.waitForListApi();
        await this.page.goto(WalletTransactionsPage.URL, { waitUntil: 'domcontentloaded' });
        this.initialResponse = await loaded;
        await expect(this.searchInput).toBeVisible({ timeout: 20000 });
        return txListFrom(this.initialResponse);
    }

    /** بيستنى الـ API بتاع السجل (اختياري: لازم الـ URL يحتوي على جزء معين) */
    waitForListApi(urlPart?: string, timeout = 20000): Promise<Response> {
        return this.page.waitForResponse(
            (res) => {
                const url = decodeURIComponent(res.url()).replace(/\+/g, ' ');
                return url.includes(WalletTransactionsPage.API) &&
                    (!urlPart || url.includes(urlPart)) &&
                    res.request().method() === 'GET';
            },
            { timeout },
        );
    }

    // ============= Search =============

    async search(text: string): Promise<Response> {
        const res = this.waitForListApi(`filter[search]=${text}`);
        await this.searchInput.fill(text);
        const response = await res;
        console.log(`🔎 Search "${text}" ➜ ${response.status()}`);
        return response;
    }

    /**
     * مسح البحث – الموقع ساعات بيرجّع النتايج من الكاش من غير request جديد،
     * فالتيست بيتأكد من الكروت نفسها مش من الـ API
     */
    async clearSearch() {
        await this.searchInput.fill('');
        await this.page.waitForLoadState('networkidle').catch(() => {});
    }

    // ============= Filters =============

    async openFilter(label: TxFilterLabel) {
        const trigger = this.filterTrigger(label);
        await expect(trigger).toBeVisible({ timeout: 15000 });
        await trigger.click();
        await expect(this.openPopover).toBeVisible({ timeout: 10000 });
    }

    async closeFilter() {
        await this.page.keyboard.press('Escape');
        await expect(this.openPopover).toBeHidden({ timeout: 5000 });
    }

    /** كل الاختيارات اللي في الفلتر */
    async getFilterOptions(label: TxFilterLabel): Promise<string[]> {
        await this.openFilter(label);
        await expect(this.openPopover.locator('span').first()).toBeVisible({ timeout: 15000 });
        const options = (await this.openPopover.locator('span').allInnerTexts()).map((t) => t.trim()).filter(Boolean);
        await this.closeFilter();
        return options;
    }

    /** يختار اختيار من فلتر ويستنى الـ API */
    async selectFilter(label: TxFilterLabel, option: string, urlPart?: string): Promise<Response> {
        await this.openFilter(label);
        const res = this.waitForListApi(urlPart);
        await this.popoverOption(option).click();
        const response = await res;
        if (await this.openPopover.isVisible()) await this.closeFilter();
        console.log(`🧩 Filter [${label}] = "${option}" ➜ ${response.status()}  ${decodeURIComponent(response.url()).split('?')[1]}`);
        return response;
    }

    /**
     * الفترة الزمنية (YYYY-MM-DD): بيضغط على يوم البداية ويوم النهاية في الكاليندر.
     * أول ضغطة لوحدها بتعمل فترة يوم واحد (from = to)، فلو from = to بنضغط مرة واحدة بس.
     * monthsBack: كام شهر نرجع ورا في الكاليندر قبل ما نختار
     */
    async selectDateRange(from: string, to: string, monthsBack = 0): Promise<Response> {
        await this.openFilter('الفترة الزمنية');
        for (let i = 0; i < monthsBack; i++) {
            await this.openPopover.getByRole('button', { name: /Previous Month/ }).click();
        }
        const res = this.waitForListApi(`filter[to_date]=${to}`);
        // أول ضغطة بتعمل request (من غير ما نستنى وقت ثابت) ➜ بنستنى الـ response بتاعه، بحد أقصى 5 ثواني
        const firstClickRequest = from !== to ? this.waitForListApi(undefined, 5000).catch(() => null) : null;
        await this.openPopover.locator(`td[data-day='${from}'] button`).click();
        if (from !== to) {
            // الكاليندر بيرجع للشهر الحالي (أو بيتقفل) بعد الـ request
            // ➜ نفتحه تاني لو اتقفل، ونرجع ورا لحد ما يوم النهاية يظهر
            await firstClickRequest;
            if (!(await this.openPopover.isVisible())) await this.openFilter('الفترة الزمنية');
            const toDay = this.openPopover.locator(`td[data-day='${to}'] button`);
            for (let i = 0; i < 12 && !(await toDay.isVisible()); i++) {
                await this.openPopover.getByRole('button', { name: /Previous Month/ }).click();
            }
            await toDay.click();
        }
        const response = await res;
        if (await this.openPopover.isVisible()) await this.closeFilter();
        console.log(`📅 Date range ${from} ➜ ${to}`);
        return response;
    }

    /** زرار اليوم في الكاليندر (الفلتر لازم يكون مفتوح) */
    calendarDay(day: string): Locator {
        return this.openPopover.locator(`td[data-day='${day}'] button`);
    }

    // ============= Read =============

    async getTotal(label: 'إجمالي الشحن' | 'إجمالي الخصومات'): Promise<number> {
        return parseAmount(await this.totalValue(label).innerText());
    }

    async getCards(): Promise<TxCard[]> {
        return this.cards.evaluateAll((articles) => articles.map((a) => {
            const text = (a as HTMLElement).innerText;
            const after = (label: string) => {
                const m = text.match(new RegExp(`${label}\\s*\\n?\\s*([^\\n]+)`));
                return m ? m[1].trim() : '';
            };
            return {
                title: (a.querySelector('h3') as HTMLElement | null)?.innerText.trim() ?? '',
                subtitle: (a.querySelector('h3')?.nextElementSibling as HTMLElement | null)?.innerText.trim() ?? '',
                status: (a.querySelector("[data-slot='status-badge']") as HTMLElement | null)?.innerText.trim() ?? '',
                createdAt: after('تاريخ الإنشاء'),
                updatedAt: after('تاريخ آخر تحديث'),
                reference: after('مرجع الدفع'),
                amount: (a.querySelector('b') as HTMLElement | null)?.innerText.trim() ?? '',
                text,
            };
        }));
    }

    /** يطبع الكروت في التيرمنال */
    async printCards(title: string) {
        const cards = await this.getCards();
        console.log(`\n🧾 ${title} – ${cards.length} card(s)`);
        // كارت الحملة: العنوان = اسم الحملة والـ subtitle = "خصم حملة" ➜ النوع في عمود والاسم/المرجع في عمود
        printTable(cards.map((c) => {
            const isTopUp = !!c.reference;
            return {
                type: isTopUp ? c.title : c.subtitle,
                status: c.status,
                amount: c.amount,
                createdAt: c.createdAt,
                updatedAt: c.updatedAt,
                'reference / campaign': isTopUp ? c.reference : c.title,
            };
        }));
    }
}

/** بيقرا السجل من Response الـ /api/wallet/transactions */
export async function txListFrom(res: Response): Promise<TxList> {
    const body = await res.json();
    return body.data as TxList;
}

/** قيمة الـ sort والفلاتر من الـ URL بتاع الـ Request */
export function queryOf(res: Response): URLSearchParams {
    return new URL(res.url()).searchParams;
}
