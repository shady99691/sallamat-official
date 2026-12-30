import { test, expect, CHATS } from '../../../fixtures/whatsappChatsApi.fixture';

// ============================================================
//  محادثات واتساب – باراميترز غلط في قائمة القوالب ➜ 422 (invalid)
// ============================================================
test.describe('API – WhatsApp Chats @api', () => {

    const cases: Array<[string, Record<string, string | number>]> = [
        ['page size 0', { paginate: 0 }], ['page size as text', { paginate: 'abc' }], ['page size 1000', { paginate: 1000 }],
        ['search of 101 characters', { 'filter[search]': 'a'.repeat(101) }],
    ];
    for (const [name, params] of cases) {
        test(`templates reject ${name} (422)`, async ({ api, conversation }) => {
            expect((await api.get(`${CHATS}/${conversation.uuid}/templates`, { params, label: `GET templates (${name})` })).status()).toBe(422);
        });
    }
});
