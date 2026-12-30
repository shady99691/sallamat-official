import { test, expect, CHATS, MESSAGES, MISSING_UUID } from '../../../fixtures/whatsappChatsApi.fixture';

// ============================================================
//  محادثات واتساب – باقي الـ endpoints من غير توكن ➜ 401 (تكملة 34)
// ============================================================
test.describe('API – WhatsApp Chats @api', () => {

    const cases: Array<['GET' | 'POST', string]> = [
        ['POST', `${CHATS}/${MISSING_UUID}/read`], ['POST', `${CHATS}/${MISSING_UUID}/unread`], ['POST', `${CHATS}/${MISSING_UUID}/unarchive`],
        ['GET', `${CHATS}/${MISSING_UUID}/customer/orders`], ['POST', `${CHATS}/${MISSING_UUID}/templates/1/preview`], ['GET', `${MESSAGES}/${MISSING_UUID}/media`],
    ];
    for (const [method, path] of cases) {
        test(`${method} ${path.replace(MISSING_UUID, '{uuid}')} without a token returns 401`, async ({ api }) => {
            expect((await api.withoutToken().call(method, path)).status()).toBe(401);
        });
    }
});
