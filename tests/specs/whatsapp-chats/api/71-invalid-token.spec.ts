import { test, expect, json, CHATS } from '../../../fixtures/whatsappChatsApi.fixture';

// ============================================================
//  محادثات واتساب – توكن غلط ➜ 401 ومفيش بيانات بترجع (security)
// ============================================================
test.describe('API – WhatsApp Chats @api', () => {

    for (const [name, Authorization] of [['a fake token', 'Bearer bad.token.value'], ['an empty token', 'Bearer '], ['the wrong scheme', 'Basic YWJj']] as const) {
        test(`${name} returns 401`, async ({ api }) => {
            const res = await api.withoutToken().get(CHATS, { label: `GET conversations (${name})`, headers: { Authorization } });
            expect(res.status()).toBe(401);
            const body = await json(res);
            expect(body.key).toBe('unauthenticated');
            expect(body.data).toBeFalsy();
        });
    }
});
