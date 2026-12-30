import { test, expect, json, CHATS } from '../../../fixtures/whatsappChatsApi.fixture';

// ============================================================
//  محادثات واتساب – سجل طلبات العميل: البيانات والصفحات (valid)
//  الصفحات من غير تكرار، وصفحة بعد الآخر ➜ فاضية
// ============================================================
test.describe('API – WhatsApp Chats @api', () => {

    test('customer orders are complete and paged without repeats', async ({ api, conversation }) => {
        const get = async (params: Record<string, number>) => {
            const res = await api.get(`${CHATS}/${conversation.uuid}/customer/orders`, { params, label: 'GET customer orders' });
            expect(res.status()).toBe(200);
            return (await json(res)).data as { orders: Array<{ id: number; number: string; total: number; currency: string; status: string; at: string }>; pagination: { total_items: number } };
        };
        const { orders, pagination } = await get({});
        test.skip(orders.length < 2, 'Needs at least 2 orders for the test customer');
        for (const o of orders) {
            expect(o.number && o.currency && o.status, `Order ${o.id} has missing data`).toBeTruthy();
            expect(o.total).toBeGreaterThanOrEqual(0);
            expect(Date.parse(o.at)).not.toBeNaN();
        }
        const paged = [...(await get({ paginate: 1, page: 1 })).orders, ...(await get({ paginate: 1, page: 2 })).orders];
        expect(paged.map((o) => o.id)).toEqual(orders.slice(0, 2).map((o) => o.id));
        expect((await get({ paginate: 1, page: pagination.total_items + 50 })).orders).toEqual([]);
    });
});
