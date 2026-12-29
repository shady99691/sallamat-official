import { test, expect, json, listConversations, CHATS } from '../../../fixtures/whatsappChatsApi.fixture';

// ============================================================
//  محادثات واتساب – المؤرشفة مش بتظهر في "غير مقروءة" ولا بتتحسب في العداد (Business Rules)
// ============================================================
test.describe('API – WhatsApp Chats @api', () => {

    test('an archived unread conversation is not in the unread tab or counter', async ({ api, conversation }) => {
        const url = `${CHATS}/${conversation.uuid}`;
        await api.post(`${url}/unarchive`, undefined, { label: 'POST unarchive' });
        const unread = (await json(await api.post(`${url}/unread`, undefined, { label: 'POST unread' }))).data.counters.unread_conversations;
        const archived = (await json(await api.post(`${url}/archive`, undefined, { label: 'POST archive' }))).data.counters.unread_conversations;
        expect((await listConversations(api, { 'filter[tab]': 'unread' })).map((c) => c.uuid)).not.toContain(conversation.uuid);
        expect(archived, 'The unread counter still counts the archived conversation').toBe(unread - 1);
    });
});
