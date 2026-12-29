import { test, expect, json, CHATS } from '../../../fixtures/whatsappChatsApi.fixture';

// ============================================================
//  محادثات واتساب – قيم فلاتر غلط ➜ 422 برسالة واضحة
// ============================================================
test.describe('API – WhatsApp Chats @api', () => {

    const cases: Array<[string, Record<string, string | number>]> = [
        ['tab', { 'filter[tab]': 'xx' }],
        ['window', { 'filter[window]': 'xx' }],
        ['archived', { 'filter[archived]': 'xx' }],
        ['page size above the limit', { paginate: 100000 }],
    ];
    for (const [name, params] of cases) {
        test(`invalid ${name} is rejected (422)`, async ({ api }) => {
            const res = await api.get(CHATS, { params, label: `GET conversations (invalid ${name})` });
            expect(res.status()).toBe(422);
            expect((await json(res)).msg).toMatch(/غير صحيح/);
        });
    }
});
