import { test, expect, json, CHATS } from '../../../fixtures/whatsappChatsApi.fixture';

// ============================================================
//  محادثات واتساب – تفاصيل العميل وسجل طلباته (UC-1: لوحة معلومات العميل)
//  إجمالي الطلبات = عدد الطلبات في السجل
// ============================================================
test.describe('API – WhatsApp Chats @api', () => {

    test('customer totals match the orders list', async ({ api, conversation }) => {
        const res = await api.get(`${CHATS}/${conversation.uuid}/customer`, { label: 'GET customer' });
        expect(res.status()).toBe(200);
        const { customer } = (await json(res)).data;
        test.skip(!customer, 'The test number is not a store customer');
        expect(customer.id).toBe(conversation.customer.id);
        expect(customer.abandoned_carts).toBeGreaterThanOrEqual(0);

        const orders = await api.get(`${CHATS}/${conversation.uuid}/customer/orders`, { label: 'GET customer orders' });
        expect(orders.status()).toBe(200);
        expect((await json(orders)).data.pagination.total_items).toBe(customer.total_orders);
    });
});
