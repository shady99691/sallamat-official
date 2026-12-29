import { test, expect, listConversations } from '../../../fixtures/whatsappChatsApi.fixture';

// ============================================================
//  محادثات واتساب – الترتيب حسب آخر رسالة، الأحدث الأول (Business Rules)
// ============================================================
test.describe('API – WhatsApp Chats @api', () => {

    test('conversations are sorted by the latest message', async ({ api }) => {
        const rows = await listConversations(api, { paginate: 50 });
        test.skip(rows.length < 2, 'Needs at least 2 conversations on the account');
        const times = rows.map((c) => Date.parse(c.last_message?.at ?? '0'));
        expect(times).toEqual([...times].sort((a, b) => b - a));
    });
});
