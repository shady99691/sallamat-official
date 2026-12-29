import { test, expect, json } from '../../../fixtures/whatsappChatsApi.fixture';

// ============================================================
//  محادثات واتساب – GET /updates بـ cursor غلط ➜ 422
// ============================================================
test.describe('API – WhatsApp Chats @api', () => {

    test('updates reject an invalid cursor (422)', async ({ api }) => {
        const res = await api.get('/whatsapp/official/updates', { params: { since: 'abc' }, label: 'GET updates (invalid)' });
        expect(res.status()).toBe(422);
        expect((await json(res)).msg).toBe('مؤشر التحديث غير صحيح.');
    });
});
