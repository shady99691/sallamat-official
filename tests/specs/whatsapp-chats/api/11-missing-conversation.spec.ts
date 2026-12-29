import { test, expect, json, CHATS, MISSING_UUID } from '../../../fixtures/whatsappChatsApi.fixture';

// ============================================================
//  محادثات واتساب – محادثة مش موجودة ➜ 404 "تعذر عرض المحادثة حاليا" (Alternative 10)
// ============================================================
test.describe('API – WhatsApp Chats @api', () => {

    const cases: Array<['GET' | 'POST', string]> = [
        ['GET', ''], ['GET', '/messages'], ['GET', '/customer'], ['GET', '/customer/orders'], ['GET', '/templates'],
        ['POST', '/read'], ['POST', '/unread'], ['POST', '/archive'], ['POST', '/unarchive'],
    ];
    for (const [method, path] of cases) {
        test(`${method} {missing}${path} returns 404`, async ({ api }) => {
            const res = await api.call(method, `${CHATS}/${MISSING_UUID}${path}`);
            expect(res.status()).toBe(404);
            const body = await json(res);
            expect(body.msg).toBe('تعذر عرض المحادثة حاليا');
            expect(body.data.reason).toBe('conversation_unavailable');
        });
    }
});
