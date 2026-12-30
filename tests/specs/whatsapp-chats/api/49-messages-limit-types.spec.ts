import { test, expect, json, CHATS } from '../../../fixtures/whatsappChatsApi.fixture';

// ============================================================
//  محادثات واتساب – limit سالب / نص / كسر / أول قيمة فوق الحد ➜ 422 (invalid)
// ============================================================
test.describe('API – WhatsApp Chats @api', () => {

    for (const limit of [-1, 'abc', 1.5, 101]) {
        test(`messages limit=${limit} is rejected (422)`, async ({ api, conversation }) => {
            const res = await api.get(`${CHATS}/${conversation.uuid}/messages`, { params: { limit }, label: `GET messages limit=${limit}` });
            expect(res.status()).toBe(422);
            expect((await json(res)).msg).toBe('عدد العناصر في الصفحة غير صحيح.');
        });
    }
});
