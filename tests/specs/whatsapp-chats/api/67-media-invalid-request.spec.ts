import { test, expect, json, newId, CHATS, MISSING_UUID } from '../../../fixtures/whatsappChatsApi.fixture';

// ============================================================
//  محادثات واتساب – مرفق مبعوت كنص مش ملف ➜ 422، ومرفق لمحادثة مش موجودة ➜ 404 (invalid)
// ============================================================
test.describe('API – WhatsApp Chats @api', () => {

    test('a file sent as plain text is rejected (422)', async ({ api, conversation }) => {
        const res = await api.post(`${CHATS}/${conversation.uuid}/messages/media`, undefined, { label: 'POST media (file as text)', multipart: { client_message_id: newId(), file: 'not a file' } });
        expect(res.status()).toBe(422);
        expect((await json(res)).msg).toBe('يرجى اختيار ملف.');
    });

    test('an attachment to a missing conversation returns 404', async ({ api }) => {
        const file = { name: 'qa.txt', mimeType: 'text/plain', buffer: Buffer.from('qa') };
        const res = await api.post(`${CHATS}/${MISSING_UUID}/messages/media`, undefined, { label: 'POST media (missing conversation)', multipart: { client_message_id: newId(), file } });
        expect(res.status()).toBe(404);
    });
});
