import { test, expect, listConversations } from '../../../fixtures/whatsappChatsApi.fixture';

// ============================================================
//  محادثات واتساب – بحث من غير نتايج ➜ list فاضية (Alternative 3)
//  الـ % والـ _ لازم يتعاملوا كحروف عادية مش wildcard
// ============================================================
test.describe('API – WhatsApp Chats @api', () => {

    for (const term of ['no-such-customer-qa', '%', '_']) {
        test(`search "${term}" returns an empty list`, async ({ api }) => {
            const rows = await listConversations(api, { 'filter[search]': term });
            expect(rows.filter((c) => !`${c.customer.name} ${c.customer.username}`.includes(term))).toEqual([]);
        });
    }
});
