import crypto from 'crypto';
import type { Page, Route } from '@playwright/test';
import { WALLET_BASE_URL } from './env';
import type { ApiChatTemplate, ApiConversation, ApiMessage, MessageStatus } from './chatsTypes';

/**
 * محاكي لـ backend المحادثات (/api/whatsapp/official) جوه البراوزر.
 *
 * ليه: حالات زي "الحساب غير متصل" و"انتهت الـ 24 ساعة" و"Meta رفضت الرسالة" مينفعش تتعمل بجد من غير ما
 * نأثر على الأكونت أو نبعت رسايل حقيقية. الردود هنا بنفس شكل ردود الـ API الحقيقي، والـ API نفسه
 * متغطي في tests/specs/whatsapp-chats/api.
 *
 *   const mock = new ChatsMock({ connected: false });
 *   await mock.install(page);          // قبل فتح الصفحة
 *   mock.on('POST messages/text', { status: 500, body: {...} });
 *   mock.sent                          // كل طلبات الإرسال اللي الصفحة بعتتها
 */
const iso = (msAgo = 0) => new Date(Date.now() - msAgo).toISOString();
const MINUTE = 60_000;

export function mockConversation(over: Partial<ApiConversation> & { name?: string | null; phone?: string } = {}): ApiConversation {
    const { name = 'عميل تجريبي', phone = '+201000000001', ...rest } = over;
    return {
        uuid: crypto.randomUUID(),
        customer: { id: 1, name, username: null, phone, avatar_url: null, initials: null },
        last_message: { preview: 'أهلا بيك', type: 'text', direction: 'inbound', status: null, file_name: null, template_name: null, is_revoked: false, at: iso(5 * MINUTE) },
        unread_count: 0, is_unread: false, is_archived: false, is_read_only: false,
        window: openWindow(),
        ...rest,
    };
}

export const openWindow = (seconds = 20 * 3600) => ({ is_open: true, expires_at: new Date(Date.now() + seconds * 1000).toISOString(), remaining_seconds: seconds });
export const closedWindow = () => ({ is_open: false, expires_at: iso(60 * MINUTE), remaining_seconds: 0 });

export function mockMessage(over: Partial<ApiMessage> = {}): ApiMessage {
    const direction = over.direction ?? 'inbound';
    const at = over.at ?? iso(5 * MINUTE);
    return {
        uuid: crypto.randomUUID(), client_message_id: null, direction, source: direction === 'inbound' ? 'customer' : 'inbox',
        type: 'text', body: 'أهلا بيك', content: null, reaction: null, media: null, template: null, reply_to: null, replied_campaign: null,
        status: direction === 'inbound' ? null : 'sent',
        timeline: direction === 'inbound' ? null : { sent_at: at, delivered_at: null, read_at: null, failed_at: null },
        error: null, can_resend: false, resent_as: null, is_edited: false, is_revoked: false, at,
        ...over,
    };
}

export function mockTemplate(over: Partial<ApiChatTemplate> = {}): ApiChatTemplate {
    return {
        id: 1, name: 'order_update', meta_name: 'order_update', category: 'utility', language: 'ar', status: 'APPROVED', header: null,
        body: 'مرحبا {{user_name}}', footer: null, buttons: [], variables: [{ key: 'user_name', name: 'user_name', component: 'body', label: 'الاسم' }],
        sendable: true, unsendable_reason: null, ...over,
    };
}

type Reply = { status: number; body?: unknown; delayMs?: number };
type Handler = Reply | ((route: Route, body: any) => Reply | 'abort');
export type SentRequest = { action: string; uuid: string; body: any; raw: string };

export class ChatsMock {
    conversations: ApiConversation[];
    messages: Record<string, ApiMessage[]> = {};
    connected: boolean;
    customer: Record<string, unknown> | null = { id: 1, name: 'عميل تجريبي', is_blacklisted: false, customer_since: iso(), total_orders: 0, total_purchases: [], abandoned_carts: 0 };
    orders: Array<Record<string, unknown>> = [];
    templates: ApiChatTemplate[];
    preview: Record<string, unknown> = { header: null, body: 'مرحبا عميل تجريبي', footer: null, buttons: [], values: [], missing: [], warnings: [], can_send: true, refusal: null };
    /** عدد الرسائل / المحادثات في الصفحة (للـ pagination) */
    messagesPageSize = 30;
    conversationsPageSize = 20;
    /** كل طلبات الإرسال (نص / مرفق / قالب / إعادة إرسال) */
    readonly sent: SentRequest[] = [];
    /** كل الأكشنز: read / unread / archive / unarchive */
    readonly actions: string[] = [];
    private updates: { conversations: ApiConversation[]; messages: ApiMessage[] } = { conversations: [], messages: [] };
    private handlers = new Map<string, Handler>();

    constructor(options: { conversations?: ApiConversation[]; connected?: boolean; templates?: ApiChatTemplate[] } = {}) {
        this.conversations = options.conversations ?? [mockConversation()];
        this.connected = options.connected ?? true;
        this.templates = options.templates ?? [mockTemplate()];
        for (const c of this.conversations) this.messages[c.uuid] = [mockMessage({ body: c.last_message?.preview ?? 'أهلا بيك' })];
    }

    get first() { return this.conversations[0]; }

    /** رد مخصوص لطلب معين: 'GET conversations' | 'GET messages' | 'POST messages/text' | 'POST archive' ... */
    on(key: string, handler: Handler) { this.handlers.set(key, handler); }
    off(key: string) { this.handlers.delete(key); }

    /** حدث جديد من Meta: بيوصل للصفحة في الـ polling اللي بعده (GET /updates) */
    pushUpdate(update: { conversations?: ApiConversation[]; messages?: ApiMessage[] }) {
        for (const c of update.conversations ?? []) {
            this.conversations = [c, ...this.conversations.filter((x) => x.uuid !== c.uuid)];
            this.updates.conversations.push(c);
        }
        this.updates.messages.push(...(update.messages ?? []));
    }

    async install(page: Page) {
        await page.route(/\/api\/whatsapp\/official\/(conversations|messages|updates)/, (route) => this.handle(route));
    }

    private counters() {
        return {
            unread_conversations: this.conversations.filter((c) => c.is_unread && !c.is_archived).length,
            unread_messages: this.conversations.filter((c) => !c.is_archived).reduce((s, c) => s + c.unread_count, 0),
        };
    }

    private pagination(total: number, page: number, size: number) {
        return { total_items: total, count_items: Math.min(size, Math.max(0, total - (page - 1) * size)), per_page: size, total_pages: Math.max(1, Math.ceil(total / size)), current_page: page, next_page_url: '', perv_page_url: '' };
    }

    private async reply(route: Route, status: number, body: unknown, delayMs = 0) {
        if (delayMs) await new Promise((r) => setTimeout(r, delayMs));
        await route.fulfill({
            status,
            headers: { 'access-control-allow-origin': WALLET_BASE_URL, 'access-control-allow-credentials': 'true', 'content-type': 'application/json' },
            body: JSON.stringify(body),
        }).catch(() => { /* الصفحة اتقفلت أو الطلب اتلغى */ });
    }

    private async handle(route: Route) {
        const req = route.request();
        const url = new URL(req.url());
        const parts = url.pathname.split('/official/')[1].split('/');
        const q = url.searchParams;
        const method = req.method();
        const ok = (data: unknown, msg = 'تمت العملية بنجاح') => this.reply(route, 200, { key: 'success', msg, data });

        const [root, id = '', ...restParts] = parts;
        const rest = restParts.join('/');
        // اسم الطلب زي ما التيست بيكتبه في on()
        let name = root === 'updates' ? 'updates' : root === 'messages' ? rest : !id ? 'conversations' : id === 'summary' ? 'summary' : rest || 'conversation';
        if (/^templates\/\d+\/preview$/.test(name)) name = 'preview';

        // الوقت المتبقي بيتحسب من وقت الانتهاء (زي الـ backend) ➜ النافذة بتخلص فعلًا أثناء التيست
        for (const c of this.conversations) {
            const left = Math.max(0, Math.floor((Date.parse(c.window.expires_at!) - Date.now()) / 1000));
            c.window = { ...c.window, is_open: left > 0, remaining_seconds: left };
        }

        const raw = method === 'POST' ? req.postDataBuffer()?.toString('utf8') ?? '' : '';
        let body: any = null;
        try { body = raw ? JSON.parse(raw) : null; } catch { /* multipart */ }
        const isSend = name.startsWith('messages/') || name === 'resend';
        if (method === 'POST' && isSend) this.sent.push({ action: name, uuid: id, body, raw });
        if (method === 'POST' && /^(read|unread|archive|unarchive)$/.test(name)) this.actions.push(name);

        const custom = this.handlers.get(`${method} ${name}`);
        if (custom) {
            const r = typeof custom === 'function' ? custom(route, body) : custom;
            if (r === 'abort') return route.abort('failed');
            return this.reply(route, r.status, r.body ?? { key: 'error', msg: 'mocked error' }, r.delayMs);
        }

        const conversation = this.conversations.find((c) => c.uuid === id);
        if (name === 'updates') {
            const data = { ...this.updates, counters: this.counters(), reset: false, next_cursor: Math.floor(Date.now() / 1000) };
            this.updates = { conversations: [], messages: [] };
            return ok(data);
        }
        if (name === 'summary') {
            return ok({
                connection: { status: this.connected ? 'connected' : 'disconnected', is_connected: this.connected, phone: '+1 555-000-0000', failure_reason: null, last_updated_at: '2026-12-29T16:00:10+02:00', notice: null },
                counters: this.counters(),
            });
        }
        if (name === 'conversations') {
            const search = (q.get('filter[search]') ?? '').toLowerCase();
            const window = q.get('filter[window]') ?? 'all';
            const rows = this.conversations.filter((c) =>
                c.is_archived === (q.get('filter[archived]') === '1')
                && (q.get('filter[tab]') !== 'unread' || c.is_unread)
                && (window === 'all' || c.window.is_open === (window === 'open'))
                && (!search || `${c.customer.name ?? ''} ${c.customer.phone}`.toLowerCase().includes(search)));
            const page = Number(q.get('page') ?? 1);
            const size = this.conversationsPageSize;
            return ok({ conversations: rows.slice((page - 1) * size, page * size), pagination: this.pagination(rows.length, page, size) });
        }
        if (root === 'conversations' && !conversation) {
            return this.reply(route, 404, { key: 'not_found', msg: 'تعذر عرض المحادثة حاليا', data: { reason: 'conversation_unavailable' } });
        }
        if (name === 'conversation') return ok(conversation);
        if (name === 'messages') {
            // الأحدث الأول، والصفحة اللي بعدها before = uuid أقدم رسالة
            const all = [...(this.messages[id] ?? [])].sort((a, b) => Date.parse(b.at) - Date.parse(a.at));
            const from = q.get('before') ? all.findIndex((m) => m.uuid === q.get('before')) + 1 : 0;
            const rows = all.slice(from, from + this.messagesPageSize);
            const has_more = all.length > from + rows.length;
            return ok({ messages: rows, has_more, next_before: has_more ? rows.at(-1)!.uuid : null });
        }
        if (name === 'customer') return ok({ customer: this.customer });
        if (name === 'customer/orders') return ok({ orders: this.orders, pagination: this.pagination(this.orders.length, 1, 10) });
        if (name === 'templates') {
            const search = (q.get('filter[search]') ?? '').toLowerCase();
            const rows = this.templates.filter((t) => t.name.toLowerCase().includes(search));
            return ok({ templates: rows, pagination: this.pagination(rows.length, 1, 20) });
        }
        if (name === 'preview') return ok({ template: this.templates[0], preview: this.preview });
        if (conversation && /^(read|unread|archive|unarchive)$/.test(name)) {
            if (name === 'read' || name === 'unread') Object.assign(conversation, { is_unread: name === 'unread', unread_count: 0 });
            else conversation.is_archived = name === 'archive';
            const msg = { archive: 'تمت أرشفة المحادثة.', unarchive: 'تم إلغاء أرشفة المحادثة.' }[name] ?? 'تم تحديث حالة المحادثة.';
            return ok({ conversation, counters: this.counters() }, msg);
        }
        if (isSend) return ok(this.sendResult(name, id, body, raw));
        return this.reply(route, 404, { key: 'not_found', msg: `mock: no reply for ${method} ${url.pathname}` });
    }

    /** رد إرسال ناجح: الرسالة بحالة "تم الإرسال" وبتتضاف لسجل المحادثة */
    private sendResult(action: string, id: string, body: any, raw: string) {
        const uuid = action === 'resend' ? Object.keys(this.messages).find((c) => this.messages[c].some((m) => m.uuid === id))! : id;
        const field = (name: string) => raw.match(new RegExp(`name="${name}"\\r\\n\\r\\n([^\\r]*)`))?.[1] ?? null;
        const file = raw.match(/name="file"; filename="([^"]*)"\r\nContent-Type: ([^\r]*)/);
        const template = this.templates.find((t) => t.id === body?.template_id);
        const message = mockMessage({
            direction: 'outbound', at: iso(), client_message_id: body?.client_message_id ?? field('client_message_id'),
            type: file ? 'document' : template ? 'template' : 'text',
            body: template ? String(this.preview.body) : body?.body ?? field('caption') ?? (action === 'resend' ? this.messages[uuid].find((m) => m.uuid === id)?.body ?? null : null),
            media: file ? { status: 'stored', mime: file[2], file_name: file[1], size: 1024, url: null } : null,
            template: template ? { name: template.name, meta_name: template.meta_name, language: 'ar', category: template.category, header: null, footer: null, buttons: [] } : null,
        });
        this.messages[uuid].push(message);
        return { message, window: this.conversations.find((c) => c.uuid === uuid)!.window, warnings: [] };
    }

    /** تحديث حالة رسالة موجودة (webhook من Meta) */
    pushStatus(message: ApiMessage, status: MessageStatus, error: ApiMessage['error'] = null) {
        const timeline = { ...(message.timeline ?? { sent_at: null, delivered_at: null, read_at: null, failed_at: null }), [`${status}_at`]: iso() };
        Object.assign(message, { status, timeline, error });
        this.updates.messages.push({ ...message });
    }
}
