import { test, expect, getMessages, CHATS } from '../../../fixtures/whatsappChatsApi.fixture';

// ============================================================
//  محادثات واتساب – الأرشفة مش بتمسح سجل الرسائل (Business Rules)
// ============================================================
test.describe('API – WhatsApp Chats @api', () => {

    test('archiving keeps the message history', async ({ api, conversation }) => {
        const before = (await getMessages(api, conversation.uuid)).messages.map((m) => m.uuid);
        expect((await api.post(`${CHATS}/${conversation.uuid}/archive`, undefined, { label: 'POST archive' })).status()).toBe(200);
        expect((await getMessages(api, conversation.uuid)).messages.map((m) => m.uuid)).toEqual(before);
    });
});
