import { test, expect, json, CHATS } from '../../../fixtures/whatsappChatsApi.fixture';

// ============================================================
//  محادثات واتساب – فلتر مش معروف أو نوعه غلط ➜ 422 (invalid)
// ============================================================
test.describe('API – WhatsApp Chats @api', () => {

    const cases: Array<[string, Record<string, string | number>]> = [
        ['tab in capital letters', { 'filter[tab]': 'UNREAD' }],
        ['archived=2', { 'filter[archived]': 2 }],
        ['archived=true', { 'filter[archived]': 'true' }],
        ['unknown filter name', { 'filter[foo]': 'x' }],
        ['filter as plain text', { filter: 'x' }],
        ['search as an array', { 'filter[search][]': 'x' }],
    ];
    for (const [name, params] of cases) {
        test(`${name} is rejected (422)`, async ({ api }) => {
            const res = await api.get(CHATS, { params, label: `GET conversations (${name})` });
            expect(res.status()).toBe(422);
            expect((await json(res)).key).toBe('validation');
        });
    }
});
