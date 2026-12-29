import { test, expect, listConversations, CHATS } from '../../../fixtures/whatsappChatsApi.fixture';

// ============================================================
//  محادثات واتساب – تبويب "غير مقروءة": غير المقروءة بس، ومن غير المؤرشفة (Business Rules)
// ============================================================
test.describe('API – WhatsApp Chats @api', () => {

    test('unread tab lists unread conversations only', async ({ api, conversation }) => {
        await api.post(`${CHATS}/${conversation.uuid}/unarchive`, undefined, { label: 'POST unarchive' });
        await api.post(`${CHATS}/${conversation.uuid}/unread`, undefined, { label: 'POST unread' });
        let rows = await listConversations(api, { 'filter[tab]': 'unread' });
        expect(rows.map((c) => c.uuid)).toContain(conversation.uuid);
        expect(rows.every((c) => c.is_unread && !c.is_archived)).toBe(true);

        await api.post(`${CHATS}/${conversation.uuid}/read`, undefined, { label: 'POST read' });
        rows = await listConversations(api, { 'filter[tab]': 'unread' });
        expect(rows.map((c) => c.uuid)).not.toContain(conversation.uuid);
    });
});
