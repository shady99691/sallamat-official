import { test, expect, json, CHATS } from '../../../fixtures/whatsappChatsApi.fixture';

// ============================================================
//  محادثات واتساب – رقم أو حجم صفحة غلط ➜ 422 (invalid)
//  101 = أول قيمة فوق الحد
// ============================================================
test.describe('API – WhatsApp Chats @api', () => {

    const cases: Array<['page' | 'paginate', string | number]> = [
        ['page', 0], ['page', -1], ['page', 'abc'],
        ['paginate', 0], ['paginate', -1], ['paginate', 'abc'], ['paginate', 101],
    ];
    for (const [param, value] of cases) {
        test(`${param}=${value} is rejected (422)`, async ({ api }) => {
            const res = await api.get(CHATS, { params: { [param]: value }, label: `GET conversations ${param}=${value}` });
            expect(res.status()).toBe(422);
            expect((await json(res)).msg).toBe(param === 'page' ? 'رقم الصفحة غير صحيح.' : 'عدد العناصر في الصفحة غير صحيح.');
        });
    }
});
