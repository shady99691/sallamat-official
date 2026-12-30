import { test, expect, CHATS, MISSING_UUID } from '../../../fixtures/whatsappChatsApi.fixture';

// ============================================================
//  محادثات واتساب – HTTP method غلط ➜ 405 (invalid)
// ============================================================
test.describe('API – WhatsApp Chats @api', () => {

    for (const [method, path] of [['PUT', ''], ['DELETE', `/${MISSING_UUID}`], ['GET', `/${MISSING_UUID}/archive`], ['GET', `/${MISSING_UUID}/messages/text`]] as const) {
        test(`${method} ${path.replace(MISSING_UUID, '{uuid}') || '/conversations'} returns 405`, async ({ api }) => {
            expect((await api.call(method, `${CHATS}${path}`)).status()).toBe(405);
        });
    }
});
