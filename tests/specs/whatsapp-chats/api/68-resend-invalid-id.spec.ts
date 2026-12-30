import { test, expect, json, newId, MESSAGES, MISSING_UUID } from '../../../fixtures/whatsappChatsApi.fixture';

// ============================================================
//  محادثات واتساب – إعادة إرسال بـ ID غلط (invalid)
//  ID رسالة شكله غلط ➜ 404، و client_message_id مش UUID ➜ 422
// ============================================================
test.describe('API – WhatsApp Chats @api', () => {

    test('resend with a malformed message id returns 404', async ({ api }) => {
        expect((await api.post(`${MESSAGES}/abc/resend`, { client_message_id: newId() })).status()).toBe(404);
    });

    test('resend rejects an invalid client_message_id (422)', async ({ api }) => {
        const res = await api.post(`${MESSAGES}/${MISSING_UUID}/resend`, { client_message_id: 'abc' });
        expect(res.status()).toBe(422);
        expect((await json(res)).msg).toBe('معرّف الطلب غير صحيح.');
    });
});
