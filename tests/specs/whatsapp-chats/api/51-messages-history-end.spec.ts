import { test, expect, getMessages } from '../../../fixtures/whatsappChatsApi.fixture';

// ============================================================
//  محادثات واتساب – آخر سجل الرسائل: مفيش أقدم ➜ list فاضية و has_more = false (valid)
// ============================================================
test.describe('API – WhatsApp Chats @api', () => {

    test('the history ends with an empty page', async ({ api, conversation }) => {
        let page = await getMessages(api, conversation.uuid, { limit: 100 });
        for (let i = 0; page.has_more && i < 20; i++) page = await getMessages(api, conversation.uuid, { limit: 100, before: page.next_before! }, 'GET older messages');
        expect(page.has_more).toBe(false);
        expect(page.next_before).toBeNull();
        const end = await getMessages(api, conversation.uuid, { before: page.messages.at(-1)!.uuid }, 'GET before the oldest message');
        expect(end).toMatchObject({ messages: [], has_more: false, next_before: null });
    });
});
