import { test, expect, listConversations } from '../../../fixtures/whatsappChatsApi.fixture';

// ============================================================
//  محادثات واتساب – فلتر فاضي = من غير فلتر (valid)
// ============================================================
test.describe('API – WhatsApp Chats @api', () => {

    const cases: Array<[string, Record<string, string>]> = [
        ['empty search', { 'filter[search]': '' }],
        ['spaces-only search', { 'filter[search]': '   ' }],
        ['empty tab', { 'filter[tab]': '' }],
    ];
    for (const [name, params] of cases) {
        test(`${name} returns the full list`, async ({ api }) => {
            const all = (await listConversations(api, { paginate: 100 })).map((c) => c.uuid);
            expect((await listConversations(api, { paginate: 100, ...params })).map((c) => c.uuid)).toEqual(all);
        });
    }
});
