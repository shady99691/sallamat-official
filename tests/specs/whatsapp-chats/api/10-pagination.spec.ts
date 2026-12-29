import { test, expect, json, CHATS } from '../../../fixtures/whatsappChatsApi.fixture';

// ============================================================
//  محادثات واتساب – الـ pagination: عدد العناصر في الصفحة، وصفحة بعد الآخر ➜ فاضية
// ============================================================
test.describe('API – WhatsApp Chats @api', () => {

    test('pagination respects the page size and an out-of-range page is empty', async ({ api }) => {
        const first = (await json(await api.get(CHATS, { params: { paginate: 1, page: 1 }, label: 'GET page 1' }))).data;
        expect(first.pagination.per_page).toBe(1);
        expect(first.conversations.length).toBeLessThanOrEqual(1);
        const beyond = await api.get(CHATS, { params: { paginate: 1, page: first.pagination.total_pages + 50 }, label: 'GET page out of range' });
        expect(beyond.status()).toBe(200);
        expect((await json(beyond)).data.conversations).toEqual([]);
    });
});
