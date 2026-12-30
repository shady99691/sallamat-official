import { test, expect, listConversations } from '../../../fixtures/whatsappChatsApi.fixture';

// ============================================================
//  محادثات واتساب – الصفحات ورا بعض = القائمة كلها، من غير تكرار ولا فقد (valid)
// ============================================================
test.describe('API – WhatsApp Chats @api', () => {

    test('consecutive pages return every conversation once', async ({ api }) => {
        const all = (await listConversations(api, { paginate: 100 })).map((c) => c.uuid);
        test.skip(all.length < 2, 'Needs at least 2 conversations that are not archived');
        const paged: string[] = [];
        for (let page = 1; page <= Math.min(all.length, 5); page++) paged.push(...(await listConversations(api, { paginate: 1, page }, `GET page ${page}`)).map((c) => c.uuid));
        expect(paged).toEqual(all.slice(0, 5));
    });
});
