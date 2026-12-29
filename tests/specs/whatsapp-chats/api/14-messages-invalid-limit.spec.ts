import { test, expect, CHATS } from '../../../fixtures/whatsappChatsApi.fixture';

// ============================================================
//  محادثات واتساب – limit غلط في سجل الرسائل ➜ 422
// ============================================================
test.describe('API – WhatsApp Chats @api', () => {

    for (const limit of [0, 99999]) {
        test(`messages limit ${limit} is rejected (422)`, async ({ api, conversation }) => {
            const res = await api.get(`${CHATS}/${conversation.uuid}/messages`, { params: { limit }, label: `GET messages limit=${limit}` });
            expect(res.status()).toBe(422);
        });
    }
});
