import { test, expect, CHATS } from '../../../fixtures/whatsappChatsApi.fixture';

// ============================================================
//  محادثات واتساب – من غير توكن ومن غير Accept: application/json ➜ لازم 401
//  🐞 السيرفر بيرجّع 500 (Route [login] not defined) ومعاه stack trace (Failed لحد ما يتصلح)
// ============================================================
test.describe('API – WhatsApp Chats @api @bug', () => {
    // بج معروف ➜ المفروض يقع، فمفيش retry
    test.describe.configure({ retries: 0 });

    test('a request without a token and without a JSON Accept header returns 401', async ({ api }) => {
        test.info().annotations.push({ type: 'bug', description: 'Unauthenticated requests without "Accept: application/json" return 500 "Route [login] not defined" with a stack trace instead of 401' });
        const res = await api.withoutToken().get(CHATS, { label: 'GET conversations (no token, Accept: */*)', headers: { Accept: '*/*' } });
        expect.soft(await res.text(), 'The response exposes internal server details').not.toMatch(/"exception"|"trace"|\/var\/www/);
        expect(res.status(), 'Unauthenticated request crashed the server').toBe(401);
    });
});
