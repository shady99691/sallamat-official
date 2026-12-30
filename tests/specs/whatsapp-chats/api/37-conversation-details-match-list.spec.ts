import { test, expect, getConversation, listConversations } from '../../../fixtures/whatsappChatsApi.fixture';

// ============================================================
//  محادثات واتساب – GET /conversations/{uuid}: تفاصيل المحادثة = نفس بياناتها في القائمة (valid)
// ============================================================
test.describe('API – WhatsApp Chats @api', () => {

    test('conversation details match its row in the list', async ({ api, conversation }) => {
        const row = (await listConversations(api, { 'filter[archived]': conversation.is_archived ? 1 : 0, paginate: 100 })).find((c) => c.uuid === conversation.uuid)!;
        const details = await getConversation(api, conversation.uuid);
        // remaining_seconds بيقل كل ثانية ➜ بنقارن وقت الانتهاء بدله
        const stable = (c: typeof row) => ({ ...c, window: { is_open: c.window.is_open, expires_at: c.window.expires_at } });
        expect(stable(details)).toEqual(stable(row));
    });
});
