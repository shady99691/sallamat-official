import { test, expect, json, listConversations, CHATS } from '../../../fixtures/whatsappChatsApi.fixture';

// ============================================================
//  محادثات واتساب – العدادات واحدة في summary و updates، وتساوي عدد تبويب غير المقروءة (valid)
// ============================================================
test.describe('API – WhatsApp Chats @api', () => {

    test('unread counters agree everywhere', async ({ api, conversation }) => {
        await api.post(`${CHATS}/${conversation.uuid}/unarchive`, undefined, { label: 'POST unarchive' });
        await api.post(`${CHATS}/${conversation.uuid}/unread`, undefined, { label: 'POST unread' });
        // toPass: رسالة جديدة ممكن توصل بين الـ requests
        await expect(async () => {
            const summary = (await json(await api.get(`${CHATS}/summary`))).data.counters;
            const updates = (await json(await api.get('/whatsapp/official/updates'))).data.counters;
            const rows = await listConversations(api, { 'filter[tab]': 'unread', paginate: 100 });
            expect(updates).toEqual(summary);
            expect(summary.unread_conversations).toBe(rows.length);
            expect(summary.unread_messages).toBe(rows.reduce((sum, c) => sum + c.unread_count, 0));
        }).toPass({ timeout: 20_000 });
    });
});
