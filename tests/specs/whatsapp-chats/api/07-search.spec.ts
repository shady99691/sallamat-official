import { test, expect, listConversations, walletUser } from '../../../fixtures/whatsappChatsApi.fixture';

// ============================================================
//  محادثات واتساب – البحث بالاسم أو الرقم، ولو جزء منه (UC-1: "يدعم البحث الجزئي")
// ============================================================
test.describe('API – WhatsApp Chats @api', () => {

    test('search finds the conversation by name or phone, even partially', async ({ api, conversation }) => {
        const archived = conversation.is_archived ? 1 : 0;
        const phone = walletUser.recipientPhone;
        const name = conversation.customer.name;
        const terms = [phone, phone.slice(1), phone.slice(4, 11), ...(name ? [name, name.slice(0, 3), name.toUpperCase()] : [])];
        for (const term of terms) {
            const rows = await listConversations(api, { 'filter[search]': term, 'filter[archived]': archived }, `GET search "${term}"`);
            expect(rows.map((c) => c.uuid), `Search "${term}" didn't find the conversation`).toContain(conversation.uuid);
        }
    });
});
