import { test, expect, CHATS } from '../../../fixtures/whatsappChatsApi.fixture';

// ============================================================
//  محادثات واتساب – رد الـ 405 ماينفعش يكشف تفاصيل السيرفر (security)
//  🐞 نفس بج bug-reports/api/BUG-01: الرد فيه exception و file و trace (Failed لحد ما يتصلح)
// ============================================================
test.describe('API – WhatsApp Chats @api @bug', () => {
    // بج معروف ➜ المفروض يقع، فمفيش retry
    test.describe.configure({ retries: 0 });

    test('a 405 response does not expose the stack trace', async ({ api }) => {
        test.info().annotations.push({ type: 'bug', description: 'BUG-01: 405 responses expose the exception, server paths and stack trace (chats endpoints on dev)' });
        const res = await api.put(CHATS, {}, { label: 'PUT conversations (wrong method)' });
        expect(res.status()).toBe(405);
        expect(await res.text(), 'The response exposes internal server details').not.toMatch(/"exception"|"trace"|\/var\/www/);
    });
});
