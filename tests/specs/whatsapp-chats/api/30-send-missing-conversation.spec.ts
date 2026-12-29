import { test, expect, newId, CHATS, MISSING_UUID } from '../../../fixtures/whatsappChatsApi.fixture';

// ============================================================
//  محادثات واتساب – إرسال لمحادثة مش موجودة ➜ 404
// ============================================================
test.describe('API – WhatsApp Chats @api', () => {

    for (const [type, data] of [['text', { body: 'qa' }], ['template', { template_id: 1, values: {} }]] as const) {
        test(`sending ${type} to a missing conversation returns 404`, async ({ api }) => {
            const res = await api.post(`${CHATS}/${MISSING_UUID}/messages/${type}`, { client_message_id: newId(), ...data }, { label: `POST ${type} (missing conversation)` });
            expect(res.status()).toBe(404);
        });
    }
});
