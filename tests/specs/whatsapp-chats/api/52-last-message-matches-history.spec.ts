import { test, expect, getConversation, getMessages } from '../../../fixtures/whatsappChatsApi.fixture';

// ============================================================
//  محادثات واتساب – آخر رسالة في القائمة = أحدث رسالة في السجل (valid)
// ============================================================
test.describe('API – WhatsApp Chats @api', () => {

    test('last_message matches the newest message', async ({ api, conversation }) => {
        const { last_message } = await getConversation(api, conversation.uuid);
        const newest = (await getMessages(api, conversation.uuid, { limit: 1 })).messages[0];
        expect(last_message).toMatchObject({ at: newest.at, type: newest.type, direction: newest.direction, status: newest.status });
    });
});
