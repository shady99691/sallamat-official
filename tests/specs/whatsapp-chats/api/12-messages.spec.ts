import { test, expect, getMessages } from '../../../fixtures/whatsappChatsApi.fixture';

// ============================================================
//  محادثات واتساب – سجل الرسائل: الأحدث الأول ومن غير تكرار (UC-1 خطوة 8)
//  الرسالة الصادرة ليها حالة، والواردة ملهاش
// ============================================================
test.describe('API – WhatsApp Chats @api', () => {

    test('messages are ordered, unique and have a valid status', async ({ api, conversation }) => {
        const { messages } = await getMessages(api, conversation.uuid);
        expect(messages.length).toBeGreaterThan(0);
        const times = messages.map((m) => Date.parse(m.at));
        expect(times).toEqual([...times].sort((a, b) => b - a));
        expect(new Set(messages.map((m) => m.uuid)).size).toBe(messages.length);
        for (const m of messages) {
            if (m.direction === 'inbound') expect(m.status).toBeNull();
            else expect(['pending', 'sent', 'delivered', 'read', 'failed']).toContain(m.status);
        }
    });
});
