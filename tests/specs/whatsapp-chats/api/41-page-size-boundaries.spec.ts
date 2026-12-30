import { test, expect, json, CHATS } from '../../../fixtures/whatsappChatsApi.fixture';

// ============================================================
//  محادثات واتساب – أقل وأكبر حجم صفحة مسموح: 1 و 100 (boundary – valid)
// ============================================================
test.describe('API – WhatsApp Chats @api', () => {

    for (const paginate of [1, 100]) {
        test(`page size ${paginate} is accepted`, async ({ api }) => {
            const res = await api.get(CHATS, { params: { paginate }, label: `GET conversations paginate=${paginate}` });
            expect(res.status()).toBe(200);
            const { pagination, conversations } = (await json(res)).data;
            expect(pagination.per_page).toBe(paginate);
            expect(conversations.length).toBe(Math.min(paginate, pagination.total_items));
        });
    }
});
