import { test, expect, json, CHATS } from '../../../fixtures/whatsappChatsApi.fixture';

// ============================================================
//  محادثات واتساب – next_page_url لازم يحافظ على حجم الصفحة (paginate)
//  🐞 اللينك بيرجع من غير paginate ➜ اللي يمشي عليه بيرجع للحجم الافتراضي وبيفوّت عناصر (Failed لحد ما يتصلح)
// ============================================================
test.describe('API – WhatsApp Chats @api @bug', () => {
    // بج معروف ➜ المفروض يقع، فمفيش retry
    test.describe.configure({ retries: 0 });

    for (const [name, path] of [['orders', 'customer/orders'], ['templates', 'templates']] as const) {
        test(`${name} next_page_url keeps the page size`, async ({ api, conversation }) => {
            test.info().annotations.push({ type: 'bug', description: `GET /conversations/{uuid}/${path}: next_page_url drops the paginate parameter` });
            const res = await api.get(`${CHATS}/${conversation.uuid}/${path}`, { params: { paginate: 1 }, label: `GET ${name} paginate=1` });
            expect(res.status()).toBe(200);
            const { pagination } = (await json(res)).data;
            test.skip(pagination.total_items < 2, `Needs at least 2 ${name}`);
            expect(new URL(pagination.next_page_url).searchParams.get('paginate'), 'next_page_url lost the page size').toBe('1');
        });
    }
});
