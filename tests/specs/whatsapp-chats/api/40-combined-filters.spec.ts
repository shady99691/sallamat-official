import { test, expect, listConversations, walletUser } from '../../../fixtures/whatsappChatsApi.fixture';

// ============================================================
//  محادثات واتساب – كذا فلتر مع بعض ➜ لازم كلهم يتطبقوا (valid)
// ============================================================
test.describe('API – WhatsApp Chats @api', () => {

    test('search and window filters are applied together', async ({ api, conversation }) => {
        const ids = async (window: 'open' | 'closed') => (await listConversations(api, {
            'filter[search]': walletUser.recipientPhone, 'filter[window]': window, 'filter[archived]': conversation.is_archived ? 1 : 0,
        })).map((c) => c.uuid);
        const [match, other] = conversation.window.is_open ? ['open', 'closed'] as const : ['closed', 'open'] as const;
        expect(await ids(match)).toContain(conversation.uuid);
        expect(await ids(other)).not.toContain(conversation.uuid);
    });
});
