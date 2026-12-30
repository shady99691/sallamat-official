import { test, expect, json, newId, CHATS } from '../../../fixtures/whatsappChatsApi.fixture';

// ============================================================
//  محادثات واتساب – template_id غلط ➜ 422 ومفيش إرسال (invalid)
// ============================================================
test.describe('API – WhatsApp Chats @api', () => {

    for (const id of ['abc', 0, -1, null]) {
        test(`template_id = ${id} is rejected (422)`, async ({ api, conversation }) => {
            const res = await api.post(`${CHATS}/${conversation.uuid}/messages/template`, { client_message_id: newId(), template_id: id, values: {} }, { label: `POST template (id ${id})` });
            expect(res.status()).toBe(422);
            expect((await json(res)).msg).toBe('يرجى اختيار قالب.');
        });
    }
});
