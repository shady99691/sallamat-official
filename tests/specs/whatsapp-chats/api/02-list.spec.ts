import { test, expect, listConversations } from '../../../fixtures/whatsappChatsApi.fixture';

// ============================================================
//  محادثات واتساب – قائمة المحادثات (UC-1 خطوة 6)
//  كل محادثة فيها: العميل، آخر رسالة ووقتها، عدد غير المقروء، حالة نافذة الـ 24 ساعة
// ============================================================
test.describe('API – WhatsApp Chats @api', () => {

    test('conversations list has the data the page needs', { tag: '@smoke' }, async ({ api, conversation }) => {
        const rows = await listConversations(api, { 'filter[archived]': conversation.is_archived ? 1 : 0 });
        expect(rows.map((c) => c.uuid)).toContain(conversation.uuid);
        for (const c of rows) {
            expect(c.customer.name || c.customer.phone, `Conversation ${c.uuid} has no name and no phone`).toBeTruthy();
            expect(c.last_message, `Conversation ${c.uuid} has no last message`).toBeTruthy();
            expect(Date.parse(c.last_message!.at)).not.toBeNaN();
            expect(c.unread_count).toBeGreaterThanOrEqual(0);
            expect(c.window.is_open).toBe(c.window.remaining_seconds > 0);
        }
    });
});
