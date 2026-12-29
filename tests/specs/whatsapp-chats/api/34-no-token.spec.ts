import { test, expect, CHATS, MESSAGES, MISSING_UUID } from '../../../fixtures/whatsappChatsApi.fixture';

// ============================================================
//  محادثات واتساب – من غير توكن ➜ 401 على كل الـ endpoints
// ============================================================
test.describe('API – WhatsApp Chats @api', () => {

    const cases: Array<['GET' | 'POST', string]> = [
        ['GET', '/whatsapp/official/updates'], ['GET', `${CHATS}/summary`], ['GET', CHATS],
        ['GET', `${CHATS}/${MISSING_UUID}`], ['GET', `${CHATS}/${MISSING_UUID}/messages`], ['GET', `${CHATS}/${MISSING_UUID}/customer`],
        ['GET', `${CHATS}/${MISSING_UUID}/templates`], ['POST', `${CHATS}/${MISSING_UUID}/archive`],
        ['POST', `${CHATS}/${MISSING_UUID}/messages/text`], ['POST', `${CHATS}/${MISSING_UUID}/messages/media`],
        ['POST', `${CHATS}/${MISSING_UUID}/messages/template`], ['POST', `${MESSAGES}/${MISSING_UUID}/resend`],
    ];
    for (const [method, path] of cases) {
        test(`${method} ${path.replace(MISSING_UUID, '{uuid}')} without a token returns 401`, async ({ api }) => {
            expect((await api.withoutToken().call(method, path)).status()).toBe(401);
        });
    }
});
