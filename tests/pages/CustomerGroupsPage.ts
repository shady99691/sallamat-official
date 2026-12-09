import { expect, type Locator, type Page, type Response } from '@playwright/test';
import { BasePage } from './BasePage';
import { BASE_URL } from '../utils/env';

/** مجموعة زي ما بترجع من الـ API */
export type CustomerGroup = {
    id: number;
    name: string;
    count_customers: number;
    created_at: string;   // بالشكل 2026/11/26
    updated_at?: string;
};

/**
 * صفحة العملاء ➜ تاب "المجموعات":
 * - مربع البحث (نفس placeholder تاب جهات الاتصال) ➜ GET /api/customer-groups?...&filter[name]=<text>
 *   والنص بيتحفظ في الـ URL كـ ?name=<text>
 * - "إنشاء مجموعة جديدة" ➜ نافذة "إنشاء جمهور" فيها حقل "اسم الجمهور" + حفظ / إلغاء / X
 *   ➜ POST /api/customer-groups  {"name": "..."}
 * - الجدول: اسم المجموعة / عدد المجموعة / تاريخ الإنشاء / الإجراءات
 *   (آخر زرار في الإجراءات = السلة الحمرا "حذف" ➜ "تأكيد الحذف" ➜ DELETE /api/customer-groups/<id>)
 */
export class CustomerGroupsPage extends BasePage {

    static readonly URL = `${BASE_URL}/customers`;
    static readonly API = '/api/customer-groups';

    // ============= Locators =============
    readonly groupsTab: Locator;           // المجموعات
    readonly searchInput: Locator;         // ابحث باسم العميل أو رقم الهاتف
    readonly dataRows: Locator;            // صفوف الجدول (كل صف فيه checkbox)
    readonly emptyState: Locator;          // لا توجد بيانات

    readonly createButton: Locator;        // إنشاء مجموعة جديدة
    readonly createDialog: Locator;        // إنشاء جمهور
    readonly nameInput: Locator;           // اسم الجمهور
    readonly saveButton: Locator;          // حفظ
    readonly cancelButton: Locator;        // إلغاء
    readonly closeIcon: Locator;           // X الحمرا فوق
    readonly errorMessage: Locator;        // رسالة الخطأ اللي بتظهر فوق (ant-message) – مثلًا "اسم الجروب مستخدم بالفعل"

    readonly deleteDialog: Locator;        // هل أنت متأكد من حذف المجموعة
    readonly confirmDeleteButton: Locator; // تأكيد الحذف

    /** المجموعات اللي التيست عملها ➜ الـ fixture بيحذفها في الآخر */
    readonly createdGroups = new Set<string>();

    constructor(page: Page) {
        super(page);
        this.groupsTab = page.getByText('المجموعات', { exact: true }).first();
        this.searchInput = page.locator("input[placeholder='ابحث باسم العميل أو رقم الهاتف']");
        this.dataRows = page.locator('table tbody tr').filter({ has: page.getByRole('checkbox') });
        this.emptyState = page.getByText('لا توجد بيانات', { exact: true });

        this.createButton = page.getByRole('button', { name: 'إنشاء مجموعة جديدة' });
        this.createDialog = page.getByRole('dialog', { name: 'إنشاء جمهور' });
        this.nameInput = this.createDialog.locator('#create-group-name');
        this.saveButton = this.createDialog.getByRole('button', { name: 'حفظ' });
        this.cancelButton = this.createDialog.getByRole('button', { name: 'إلغاء' });
        this.closeIcon = this.createDialog.locator('svg.lucide-circle-x');
        this.errorMessage = page.locator('.ant-message-notice-error').last();

        this.deleteDialog = page.getByRole('dialog', { name: 'هل أنت متأكد من حذف المجموعة' });
        this.confirmDeleteButton = this.deleteDialog.getByRole('button', { name: 'تأكيد الحذف' });
    }

    /** صف المجموعة باسمها بالظبط (عمود "اسم المجموعة") */
    row(name: string): Locator {
        return this.dataRows.filter({
            has: this.page.locator('td:nth-child(2)').getByText(name, { exact: true }),
        });
    }

    /** السلة الحمرا = آخر زرار في عمود الإجراءات */
    deleteButton(name: string): Locator {
        return this.row(name).locator('td').last().getByRole('button').last();
    }

    // ============= Navigation =============

    /** يفتح صفحة العملاء ➜ تاب المجموعات ويستنى قائمة المجموعات */
    async open() {
        await this.page.goto(CustomerGroupsPage.URL, { waitUntil: 'domcontentloaded' });
        await expect(this.groupsTab).toBeVisible({ timeout: 45000 });
        await expect(async () => {
            const loaded = this.waitForListApi(undefined, 8000);
            await this.groupsTab.click();
            await loaded;
            await expect(this.createButton).toBeVisible({ timeout: 8000 });
        }).toPass({ timeout: 60000, intervals: [500, 1000, 2000] });
        await this.page.waitForLoadState('networkidle').catch(() => {});
    }

    private isListResponse(res: Response) {
        return res.url().includes(`${CustomerGroupsPage.API}?`) && res.request().method() === 'GET';
    }

    /** الـ URL بعد فك الـ encoding (+ = مسافة) */
    static decodeUrl(url: string) {
        return decodeURIComponent(url.replace(/\+/g, ' '));
    }

    /** بيستنى API قائمة المجموعات (الصفحة الأولى) – اختياري: لازم الـ URL يحتوي على جزء معين */
    waitForListApi(urlPart?: string, timeout = 30000): Promise<Response> {
        return this.page.waitForResponse(
            (res) => {
                if (!this.isListResponse(res)) return false;
                const url = CustomerGroupsPage.decodeUrl(res.url());
                return /[?&]page=1(&|$)/.test(url) && (!urlPart || url.includes(urlPart));
            },
            { timeout },
        );
    }

    // ============= Search =============

    /** يكتب في مربع البحث ويستنى نتيجة الـ API */
    async search(text: string): Promise<Response> {
        const res = this.waitForListApi(`filter[name]=${text}`);
        await this.searchInput.fill(text);
        const response = await res;
        console.log(`🔎 Groups search "${text}" ➜ ${response.status()}`);
        return response;
    }

    /** يمسح البحث (الصفحة ممكن ترجع الداتا المتخزنة من غير request جديد) */
    async clearSearch() {
        await this.searchInput.fill('');
        await expect(this.searchInput).toHaveValue('');
    }

    // ============= Create =============

    async openCreateDialog() {
        await this.createButton.click();
        await expect(this.createDialog).toBeVisible({ timeout: 10000 });
        await expect(this.nameInput).toBeVisible();
    }

    /** يفتح النافذة ويكتب الاسم ويضغط حفظ ➜ بيرجّع الـ POST Response (ممكن يكون 422 للاسم المكرر) */
    async createGroup(name: string): Promise<Response> {
        await this.openCreateDialog();
        await this.nameInput.fill(name);
        const res = this.page.waitForResponse(
            (r) => r.url().endsWith(CustomerGroupsPage.API) && r.request().method() === 'POST',
            { timeout: 30000 },
        );
        await this.saveButton.click();
        const response = await res;
        if (response.ok()) this.createdGroups.add(name);
        console.log(`➕ Create group "${name}" ➜ ${response.status()}`);
        return response;
    }

    // ============= Delete =============

    /**
     * يدوّر على المجموعة ويحذفها (السلة الحمرا ➜ تأكيد الحذف).
     * البحث بنص فيه مسافة مش شغال ➜ بندوّر بأطول كلمة في الاسم،
     * ولو مربع البحث فيه نفس النص أصلًا مش هيتبعت request جديد ➜ منبحثش تاني.
     */
    async deleteGroup(name: string) {
        const keyword = name.split(/\s+/).sort((a, b) => b.length - a.length)[0];
        if (await this.searchInput.inputValue() !== keyword) await this.search(keyword);
        await expect(this.row(name)).toHaveCount(1, { timeout: 15000 });
        await this.deleteButton(name).click();
        await expect(this.deleteDialog).toBeVisible({ timeout: 10000 });
        const res = this.page.waitForResponse(
            (r) => r.url().includes(`${CustomerGroupsPage.API}/`) && r.request().method() === 'DELETE',
            { timeout: 30000 },
        );
        // بعد الحذف القائمة بتتحمل تاني – لازم نستناها، وإلا أي كتابة في البحث بعدها بتترجع للنص القديم
        const refreshed = this.waitForListApi();
        await this.confirmDeleteButton.click();
        expect((await res).ok(), `Delete group "${name}" failed`).toBeTruthy();
        await refreshed;
        await expect(this.row(name)).toHaveCount(0, { timeout: 15000 });
        this.createdGroups.delete(name);
        console.log(`🗑️  Deleted group "${name}"`);
    }

    // ============= Table =============

    async getRowsCount(): Promise<number> {
        return this.dataRows.count();
    }

    /** أسماء المجموعات اللي في الجدول */
    async getNames(): Promise<string[]> {
        if (await this.dataRows.count() === 0) return [];
        return (await this.dataRows.locator('td:nth-child(2)').allInnerTexts()).map((n) => n.trim());
    }

    /** عدد العملاء في المجموعة (عمود "عدد المجموعة") */
    async getCount(name: string): Promise<string> {
        return (await this.row(name).locator('td:nth-child(3)').innerText()).trim();
    }

    /** يطبع الجدول في التيرمنال */
    async printTable(title: string) {
        const rows = await this.dataRows.evaluateAll((trs) => trs.map((tr) => {
            const cell = (i: number) => (tr.children[i] as HTMLElement | undefined)?.innerText.trim() ?? '';
            return { 'اسم المجموعة': cell(1), 'عدد المجموعة': cell(2), 'تاريخ الإنشاء': cell(3) };
        }));
        console.log(`\n📋 ${title} – ${rows.length} row(s)`);
        if (rows.length) console.table(rows);
    }
}

/** بيقرا قائمة المجموعات من الـ Response (data.data) */
export async function groupsFrom(res: Response): Promise<CustomerGroup[]> {
    const body = await res.json();
    return (body?.data?.data ?? []) as CustomerGroup[];
}

/** اسم مجموعة فريد من غير مسافات (البحث بنص فيه مسافة مش شغال – شوف 07-search-name-with-space) */
export const uniqueGroupName = (prefix = 'AutoGroup') => `${prefix}_${Date.now()}`;

/** تاريخ النهارده بتوقيت السعودية بنفس شكل الـ API (2026/11/26) */
export const todayRiyadh = () =>
    new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Riyadh' }).format(new Date()).replace(/-/g, '/');
