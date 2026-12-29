import { test, expect, json, getMessages, newId, MESSAGES, MISSING_UUID } from '../../../fixtures/whatsappChatsApi.fixture';

// ============================================================
//  محادثات واتساب – إعادة الإرسال: رسالة مش موجودة 404، ومن غير client_message_id ➜ 422 (UC-2: إعادة الإرسال)
// ============================================================
test.describe('API – WhatsApp Chats @api', () => {

    test('resend rejects a missing message', async ({ api }) => {
        const res = await api.post(`${MESSAGES}/${MISSING_UUID}/resend`, { client_message_id: newId() }, { label: 'POST resend (missing)' });
        expect(res.status()).toBe(404);
        expect((await json(res)).data.reason).toBe('message_unavailable');
    });

    test('resend requires client_message_id (422)', async ({ api, conversation }) => {
        const m = (await getMessages(api, conversation.uuid)).messages.find((x) => x.direction === 'outbound');
        test.skip(!m, 'No outbound message in the test conversation');
        expect((await api.post(`${MESSAGES}/${m!.uuid}/resend`, {}, { label: 'POST resend (no id)' })).status()).toBe(422);
    });
});
