import { test, expect, listConversations } from '../../../fixtures/whatsappChatsApi.fixture';

// ============================================================
//  محادثات واتساب – SQL / HTML / رموز في البحث ➜ نص عادي: مفيش 500 ومفيش محادثات بترجع (security)
// ============================================================
test.describe('API – WhatsApp Chats @api', () => {

    for (const term of ["' OR 1=1 --", '" OR ""="', "'; SELECT SLEEP(5); --", '<script>alert(1)</script>', '\\', '😀']) {
        test(`search ${term} is treated as plain text`, async ({ api }) => {
            const rows = await listConversations(api, { 'filter[search]': term });
            expect(rows.filter((c) => !`${c.customer.name} ${c.customer.username}`.includes(term))).toEqual([]);
        });
    }
});
