import { test, expect, json, CHATS } from '../../../fixtures/whatsappChatsApi.fixture';

// ============================================================
//  محادثات واتساب – طول نص البحث: 100 حرف مقبول و 101 مرفوض (boundary)
// ============================================================
test.describe('API – WhatsApp Chats @api', () => {

    test('search accepts 100 characters', async ({ api }) => {
        expect((await api.get(CHATS, { params: { 'filter[search]': 'a'.repeat(100) }, label: 'GET search (100 chars)' })).status()).toBe(200);
    });

    test('search rejects 101 characters (422)', async ({ api }) => {
        const res = await api.get(CHATS, { params: { 'filter[search]': 'a'.repeat(101) }, label: 'GET search (101 chars)' });
        expect(res.status()).toBe(422);
        expect((await json(res)).msg).toBe('يجب ألا يزيد نص البحث عن 100 حرف.');
    });
});
