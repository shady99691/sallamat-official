import { test, expect, getMessages } from '../../../fixtures/whatsappChatsApi.fixture';

// ============================================================
//  محادثات واتساب – أقل وأكبر limit لسجل الرسائل: 1 و 100 (boundary – valid)
// ============================================================
test.describe('API – WhatsApp Chats @api', () => {

    test('messages limit accepts 1 and 100', async ({ api, conversation }) => {
        const max = await getMessages(api, conversation.uuid, { limit: 100 }, 'GET messages limit=100');
        const one = await getMessages(api, conversation.uuid, { limit: 1 }, 'GET messages limit=1');
        expect(one.messages.map((m) => m.uuid)).toEqual([max.messages[0].uuid]);
        expect(one.has_more).toBe(max.messages.length > 1);
    });
});
