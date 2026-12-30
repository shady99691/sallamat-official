import { test, expect, json } from '../../../fixtures/whatsappChatsApi.fixture';

// ============================================================
//  محادثات واتساب – cursor صفر / سالب / تاريخ / SQL ➜ 422 (invalid)
// ============================================================
test.describe('API – WhatsApp Chats @api', () => {

    for (const since of [0, -1, '2020-01-01T00:00:00Z', "1' OR '1'='1"]) {
        test(`updates since=${since} is rejected (422)`, async ({ api }) => {
            const res = await api.get('/whatsapp/official/updates', { params: { since }, label: `GET updates since=${since}` });
            expect(res.status()).toBe(422);
            expect((await json(res)).msg).toBe('مؤشر التحديث غير صحيح.');
        });
    }
});
