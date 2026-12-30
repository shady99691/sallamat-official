import { test, expect, CHATS } from '../../../fixtures/whatsappChatsApi.fixture';

// ============================================================
//  محادثات واتساب – صفحات غلط في سجل الطلبات ➜ 422 (invalid)
// ============================================================
test.describe('API – WhatsApp Chats @api', () => {

    for (const [param, value] of [['page', 0], ['paginate', 0], ['paginate', 'abc'], ['paginate', 1000]] as const) {
        test(`orders ${param}=${value} is rejected (422)`, async ({ api, conversation }) => {
            const res = await api.get(`${CHATS}/${conversation.uuid}/customer/orders`, { params: { [param]: value }, label: `GET orders ${param}=${value}` });
            expect(res.status()).toBe(422);
        });
    }
});
