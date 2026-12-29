import { test, expect, json, newId, CHATS } from '../../../fixtures/whatsappChatsApi.fixture';

// ============================================================
//  محادثات واتساب – إرسال قالب من غير اختيار قالب ➜ 422
// ============================================================
test.describe('API – WhatsApp Chats @api', () => {

    test('template message without a template is rejected (422)', async ({ api, conversation }) => {
        const res = await api.post(`${CHATS}/${conversation.uuid}/messages/template`, { client_message_id: newId() }, { label: 'POST template (no template)' });
        expect(res.status()).toBe(422);
        expect((await json(res)).msg).toBe('يرجى اختيار قالب.');
    });
});
