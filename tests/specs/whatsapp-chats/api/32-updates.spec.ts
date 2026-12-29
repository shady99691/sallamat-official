import { test, expect, json, CHATS } from '../../../fixtures/whatsappChatsApi.fixture';

// ============================================================
//  محادثات واتساب – GET /updates: التغيير بيوصل للصفحة من غير reload (UC-1 خطوة 16)
//  نغيّر حالة المحادثة ➜ لازم ترجع في التحديث اللي بعده
// ============================================================
test.describe('API – WhatsApp Chats @api', () => {

    test('updates return a conversation that changed after the cursor', async ({ api, conversation }) => {
        const { next_cursor } = (await json(await api.get('/whatsapp/official/updates', { label: 'GET updates (cursor)' }))).data;
        await api.post(`${CHATS}/${conversation.uuid}/${conversation.is_unread ? 'read' : 'unread'}`, undefined, { label: 'POST change read state' });
        await expect.poll(async () => {
            const res = await api.get('/whatsapp/official/updates', { params: { since: next_cursor }, label: 'GET updates (since)' });
            return (await json(res)).data.conversations.map((c: { uuid: string }) => c.uuid);
        }, { timeout: 15_000 }).toContain(conversation.uuid);
    });
});
