import { expect, type Locator, type Page, type Response } from '@playwright/test';
import { BasePage } from './BasePage';
import { WALLET_BASE_URL } from '../utils/env';
import { printTable } from '../utils/printTable';

/** معاملة زي ما بترجع من الـ API (/api/wallet/show و /api/wallet/transactions) */
export type WalletTransaction = {
    kind: 'topup' | 'campaign_deduction' | string;
    amount: string;              // "500.00"
    status: string;              // success / pending / failed / cancelled ...
    created_at: string;
    last_updated_at: string;
    topup?: { provider: string; payment_reference: string };
    campaign?: { name?: string; type?: string; status?: string; messages_count?: number } & Record<string, unknown>;
};

/** داتا المحفظة زي ما بترجع من GET /api/wallet/show */
export type WalletInfo = {
    currency: string;
    available_balance: string;
    total_topups: string;
    total_deductions: string;
    is_low_balance: boolean;
    low_balance_message: string | null;
    recent_transactions: WalletTransaction[];
    has_running_campaigns: boolean;
};

/**
 * توحيد نص المبلغ المعروض عشان يتقارن بقيمة الـ API.
 * بيشيل حروف الاتجاه المخفية (⁦ ⁩ LRM RLM) وفاصلة الآلاف، وبيحوّل علامة الطرح الرياضية
 * "−" (U+2212) اللي الموقع بيعرض بيها السالب لـ "-" العادية اللي في الـ API:
 * "⁦−1,070.00⁩ ج.م" ➜ "-1070.00 ج.م"
 */
export function normalizeAmount(text: string): string {
    return text.replace(/[⁦-⁩‎‏,]/g, '').replace(/−/g, '-');
}

/**
 * المبلغ من النص المعروض ➜ رقم: "⁦+1,500.00⁩ ج.م" ➜ 1500 ، "−70.00 ج.م" ➜ -70
 */
export function parseAmount(text: string): number {
    const clean = normalizeAmount(text);
    const match = clean.match(/[-+]?\d+(\.\d+)?/);
    if (!match) throw new Error(`No amount found in "${text}"`);
    return Number(match[0]);
}

/** "08/12/2026 · 11:12" ➜ Date (بالدقيقة) */
export function parseUiDate(text: string): Date {
    const m = text.match(/(\d{2})\/(\d{2})\/(\d{4})\s*·\s*(\d{2}):(\d{2})/);
    if (!m) throw new Error(`Unexpected date format "${text}"`);
    const [, d, mo, y, h, mi] = m;
    return new Date(Number(y), Number(mo) - 1, Number(d), Number(h), Number(mi));
}

/** "2026-12-08T11:12:23+02:00" ➜ "08/12/2026 · 11:12" (نفس شكل الصفحة، بتوقيت الـ API نفسه) */
export function apiDateToUi(iso: string): string {
    const m = iso.match(/^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})/);
    if (!m) throw new Error(`Unexpected API date "${iso}"`);
    const [, y, mo, d, h, mi] = m;
    return `${d}/${mo}/${y} · ${h}:${mi}`;
}

/**
 * صفحة المحفظة (/wallet):
 * - 3 كروت: الرصيد المتاح / إجمالي المبالغ المضافة / إجمالي المبالغ المخصومة
 * - زرار "شحن المحفظة" ➜ /wallet/top-up
 * - جدول "آخر المعاملات" (نوع المعاملة / الحالة / المبلغ / تاريخ آخر تحديث) + "عرض جميع المعاملات" ➜ /wallet/transactions
 * - رصيد المحفظة في الهيدر (فوق) ➜ لينك لـ /wallet
 * الداتا كلها من GET /api/wallet/show
 */
export class WalletPage extends BasePage {

    static readonly URL = `${WALLET_BASE_URL}/wallet`;
    static readonly API = '/api/wallet/show';

    /** حالات الشحن الأربعة اللي في الـ PDF – بالشكل اللي بيظهر في الصفحة */
    static readonly TOPUP_STATUSES = ['قيد المراجعة', 'ناجحة', 'فاشلة', 'ملغاة'] as const;

    /** نص تنبيه انخفاض الرصيد (UC-1) */
    static readonly LOW_BALANCE_TEXT = 'رصيد محفظتك منخفض. يرجى شحن المحفظة لضمان استمرار إرسال الرسائل.';

    // ============= Locators =============
    readonly title: Locator;                // المحفظة
    readonly topUpButton: Locator;          // شحن المحفظة
    readonly viewAllLink: Locator;          // عرض جميع المعاملات
    readonly recentRows: Locator;           // صفوف جدول آخر المعاملات
    readonly emptyRecent: Locator;          // لا توجد معاملات مسجلة حتى الآن.
    readonly headerBalanceLink: Locator;    // رصيد المحفظة في الهيدر

    /** آخر Response لـ /api/wallet/show (بيتسجل في open) */
    info?: WalletInfo;

    constructor(page: Page) {
        super(page);
        const main = page.locator('main').last();
        this.title = main.getByText('المحفظة', { exact: true }).first();
        this.topUpButton = main.getByRole('button', { name: /شحن المحفظة/ }).first();
        this.viewAllLink = main.getByText('عرض جميع المعاملات', { exact: true });
        this.recentRows = main.locator('table tbody tr');
        this.emptyRecent = main.getByText(/لا توجد معاملات مسجلة/);
        this.headerBalanceLink = page.getByRole('link', { name: /رصيد المحفظة/ }).first();
    }

    /** الكارت كله (العنوان + الرقم) – مثلًا cardValue('الرصيد المتاح') ➜ "الرصيد المتاح ⁦500.00⁩ ج.م" */
    cardValue(label: 'الرصيد المتاح' | 'إجمالي المبالغ المضافة' | 'إجمالي المبالغ المخصومة'): Locator {
        return this.page.locator('main').last()
            .locator(`xpath=.//*[normalize-space(text())='${label}']/ancestor::div[contains(.,'ج.م')][1]`);
    }

    // ============= Navigation =============

    /** يفتح الصفحة ويستنى /api/wallet/show ➜ بيرجّع الداتا */
    async open(): Promise<WalletInfo> {
        const res = this.waitForWalletApi();
        await this.page.goto(WalletPage.URL, { waitUntil: 'domcontentloaded' });
        this.info = await walletInfoFrom(await res);
        await expect(this.cardValue('الرصيد المتاح')).toBeVisible({ timeout: 20000 });
        return this.info;
    }

    waitForWalletApi(): Promise<Response> {
        return this.page.waitForResponse(
            (r) => r.url().includes(WalletPage.API) && r.request().method() === 'GET' && r.status() === 200,
            { timeout: 20000 },
        );
    }

    // ============= Read =============

    async getCardAmount(label: Parameters<WalletPage['cardValue']>[0]): Promise<number> {
        return parseAmount(await this.cardValue(label).innerText());
    }

    async getHeaderBalance(): Promise<number> {
        return parseAmount(await this.headerBalanceLink.innerText());
    }

    /** صفوف جدول آخر المعاملات */
    async getRecentRows(): Promise<{ type: string; status: string; amount: string; updatedAt: string }[]> {
        return this.recentRows.evaluateAll((trs) => trs.map((tr) => {
            const td = (i: number) => (tr.querySelector(`td:nth-child(${i})`) as HTMLElement | null)?.innerText.trim() ?? '';
            return { type: td(1), status: td(2), amount: td(3), updatedAt: td(4) };
        }));
    }

    /** يطبع الكروت وآخر المعاملات في التيرمنال */
    async printSummary(title: string) {
        console.log(`\n💰 ${title}`);
        printTable([{
            'الرصيد المتاح': await this.getCardAmount('الرصيد المتاح'),
            'إجمالي المبالغ المضافة': await this.getCardAmount('إجمالي المبالغ المضافة'),
            'إجمالي المبالغ المخصومة': await this.getCardAmount('إجمالي المبالغ المخصومة'),
        }]);
        printTable(await this.getRecentRows(), ['type', 'status', 'amount', 'updatedAt']);
    }
}

/**
 * المعاملات اللي ظهرت في after ومكانتش في before.
 * الأكونت مشترك (حد تاني ممكن يشحن في نفس الوقت) ➜ بنقارن المعاملات نفسها مش الرصيد الإجمالي
 */
export function newTransactions(before: WalletInfo, after: WalletInfo): WalletTransaction[] {
    const key = (t: WalletTransaction) => `${t.kind}|${t.created_at}|${t.topup?.payment_reference ?? ''}|${t.amount}`;
    const old = new Set(before.recent_transactions.map(key));
    return after.recent_transactions.filter((t) => !old.has(key(t)));
}

/** بيقرا داتا المحفظة من Response الـ /api/wallet/show */
export async function walletInfoFrom(res: Response): Promise<WalletInfo> {
    const body = await res.json();
    return body.data as WalletInfo;
}
