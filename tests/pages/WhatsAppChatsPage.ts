import { expect, type Locator, type Page, type Response } from '@playwright/test';
import { BasePage } from './BasePage';
import { WALLET_BASE_URL } from '../utils/env';
import type { ApiConversation, ApiMessage } from '../utils/chatsTypes';

/**
 * صفحة محادثات WhatsApp Official (/whatsapp-chats) – UC-1 و UC-2:
 * - فوق: حالة الاتصال + آخر تحديث ناجح
 * - يمين: قائمة المحادثات (بحث / حالة النافذة / الأرشفة / الكل – غير مقروءة)
 * - شمال: المحادثة المفتوحة (?c=<uuid>) + حقل الإرسال + القوالب
 * الداتا من GET /api/whatsapp/official/conversations، والجديد بييجي بـ polling من /updates
 */
export class WhatsAppChatsPage extends BasePage {

    static readonly URL = `${WALLET_BASE_URL}/whatsapp-chats`;
    static readonly WINDOW_CLOSED = 'انتهت نافذة خدمة العميل، يمكنك إرسال قالب معتمد فقط.';
    static readonly DISCONNECTED = 'حساب WhatsApp Business Platform غير متصل. قد لا تكون بيانات المحادثات محدثة، ولا يمكن إرسال الرسائل حاليًا';
    static readonly STATUS_LABELS: Record<string, string> = {
        pending: 'جاري الارسال', sent: 'تم الإرسال', delivered: 'تم التسليم', read: 'تمت القراءة', failed: 'فشل الإرسال',
    };

    // ============= القائمة =============
    readonly title: Locator;
    readonly list: Locator;
    readonly rows: Locator;
    readonly searchInput: Locator;
    readonly allTab: Locator;
    readonly unreadTab: Locator;
    readonly clearAll: Locator;
    readonly emptyState: Locator;           // لا توجد محادثات.
    // ============= المحادثة =============
    readonly chat: Locator;
    readonly bubbles: Locator;
    readonly actionsButton: Locator;
    readonly customerPanel: Locator;
    readonly dialog: Locator;
    // ============= الإرسال =============
    readonly messageInput: Locator;
    readonly sendButton: Locator;
    readonly emojiButton: Locator;
    readonly attachButton: Locator;
    readonly fileInput: Locator;
    readonly templateButton: Locator;
    readonly templateSearch: Locator;
    readonly sendTemplateButton: Locator;

    constructor(page: Page) {
        super(page);
        this.title = page.getByRole('heading', { name: 'محادثات WhatsApp Official' });
        this.list = page.getByRole('region', { name: 'محادثات WhatsApp Official' });
        this.rows = this.list.locator('button:has([data-slot="avatar"])');
        this.searchInput = this.list.getByPlaceholder('ابحث باسم العميل أو رقم الهاتف');
        this.allTab = this.list.getByRole('tab', { name: /^الكل/ });
        this.unreadTab = this.list.getByRole('tab', { name: /^غير مقروءة/ });
        this.clearAll = this.list.getByText('مسح الكل', { exact: true }).first();

        this.emptyState = page.getByText('لا توجد محادثات.', { exact: true });

        this.actionsButton = page.getByRole('button', { name: 'إجراءات المحادثة' });
        this.chat = page.locator('section').filter({ has: this.actionsButton });
        this.bubbles = this.chat.locator('div[class*="max-w-[80%]"]');
        this.customerPanel = page.getByRole('complementary', { name: 'تفاصيل العميل' });
        this.dialog = page.getByRole('dialog').last();

        this.messageInput = this.chat.locator('form textarea');
        this.sendButton = this.chat.locator('form button[type="submit"]');
        this.emojiButton = this.chat.getByRole('button', { name: 'إضافة رمز تعبيري' });
        this.attachButton = this.chat.getByRole('button', { name: 'إرفاق ملف' });
        this.fileInput = this.chat.locator('form input[type="file"]');
        this.templateButton = this.chat.getByRole('button', { name: 'إرسال قالب' });
        this.templateSearch = this.dialog.getByPlaceholder('ابحث باسم القالب');
        this.sendTemplateButton = this.dialog.getByRole('button', { name: 'إرسال القالب', exact: true });
    }

    // ============= Navigation =============

    /** رد GET /conversations (القائمة) */
    waitForList(match: (url: URL) => boolean = () => true): Promise<Response> {
        return this.page.waitForResponse((r) => {
            const url = new URL(r.url());
            return /\/official\/conversations$/.test(url.pathname) && r.request().method() === 'GET' && match(url);
        }, { timeout: 20_000 });
    }

    /** يفتح الصفحة ➜ المحادثات اللي رجعت من الـ API */
    async open(conversationUuid?: string): Promise<ApiConversation[]> {
        const res = this.waitForList();
        await this.page.goto(WhatsAppChatsPage.URL + (conversationUuid ? `?c=${conversationUuid}` : ''), { waitUntil: 'domcontentloaded' });
        const body = await (await res).json().catch(() => null);
        // أكونت من غير محادثات ➜ الصفحة بتعرض الشاشة الفاضية من غير القائمة والبحث
        await expect(this.searchInput.or(this.emptyState)).toBeVisible({ timeout: 20_000 });
        return body?.data?.conversations ?? [];
    }

    /** صف المحادثة في القائمة بالاسم أو الرقم */
    row(text: string): Locator {
        return this.rows.filter({ hasText: text });
    }

    async openConversation(text: string) {
        await this.row(text).first().click();
        await expect(this.actionsButton).toBeVisible({ timeout: 15_000 });
        await expect(this.bubbles.first()).toBeVisible({ timeout: 15_000 });
    }

    // ============= Filters =============

    /** القايمة المنسدلة اللي مكتوب عليها دلوقتي `current` ➜ يختار `option` */
    async pickFilter(current: string, option: string) {
        await this.list.locator('[data-slot="popover-trigger"]').filter({ hasText: current }).click();
        await this.page.locator('[data-slot="popover-content"]').getByText(option, { exact: true }).click();
    }

    async search(text: string): Promise<ApiConversation[]> {
        const res = this.waitForList((u) => u.searchParams.get('filter[search]') === text);
        await this.searchInput.fill(text);
        return (await (await res).json()).data.conversations;
    }

    // ============= Conversation =============

    async chooseAction(name: 'تحديد كغير مقروءة' | 'أرشفة المحادثة' | 'إلغاء أرشفة المحادثة' | 'عرض تفاصيل العميل') {
        await this.actionsButton.click();
        await this.page.getByRole('menuitem', { name, exact: true }).click();
    }

    /** فقاعة الرسالة اللي فيها النص ده */
    bubble(text: string | RegExp): Locator {
        return this.bubbles.filter({ hasText: text });
    }

    async openMessageDetails(bubble: Locator) {
        await bubble.getByRole('button', { name: /^تفاصيل الرسالة/ }).click();
        await expect(this.dialog.getByRole('heading', { name: 'تفاصيل الرسالة' })).toBeVisible();
    }

    // ============= Sending =============

    async sendText(text: string) {
        await this.messageInput.fill(text);
        await this.sendButton.click();
    }

    async openTemplates() {
        await this.templateButton.click();
        await expect(this.templateSearch).toBeVisible();
    }

    async selectTemplate(name: string) {
        await this.dialog.getByRole('heading', { name, exact: true }).click();
    }

    /** "16:47" من تاريخ الـ API (بتوقيت الـ API نفسه) */
    static time(isoDate: string): string {
        return isoDate.match(/T(\d{2}:\d{2})/)![1];
    }

    /** النص اللي بيظهر في الفقاعة للرسالة دي */
    static visibleText(m: ApiMessage): string | null {
        return m.body ?? m.media?.file_name ?? null;
    }
}
