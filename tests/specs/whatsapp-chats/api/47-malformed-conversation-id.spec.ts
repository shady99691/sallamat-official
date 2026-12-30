import { test, expect, json, CHATS } from '../../../fixtures/whatsappChatsApi.fixture';

// ============================================================
//  محادثات واتساب – ID محادثة شكله غلط (مش UUID) ➜ 404 مش 500 (invalid)
// ============================================================
test.describe('API – WhatsApp Chats @api', () => {

    const cases: Array<['GET' | 'POST', string]> = [
        ['GET', ''], ['GET', '/messages'], ['GET', '/customer'], ['GET', '/customer/orders'], ['GET', '/templates'],
        ['POST', '/read'], ['POST', '/unread'], ['POST', '/archive'], ['POST', '/unarchive'],
    ];
    for (const [method, path] of cases) {
        test(`${method} {not-a-uuid}${path} returns 404`, async ({ api }) => {
            const res = await api.call(method, `${CHATS}/abc${path}`);
            expect(res.status()).toBe(404);
            expect((await json(res)).key).toBe('not_found');
        });
    }
});
