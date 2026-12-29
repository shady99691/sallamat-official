import { test, expect, listConversations } from '../../../fixtures/whatsappChatsApi.fixture';

// ============================================================
//  محادثات واتساب – محادثة واحدة بس لكل رقم (Business Rules: منع السجلات المكررة)
// ============================================================
test.describe('API – WhatsApp Chats @api', () => {

    test('each phone number has one conversation only', async ({ api }) => {
        const rows = [...await listConversations(api, { paginate: 50 }), ...await listConversations(api, { paginate: 50, 'filter[archived]': 1 })];
        const phones = rows.filter((c) => !c.is_read_only && c.customer.phone).map((c) => c.customer.phone!.replace(/\D/g, ''));
        expect(phones.filter((p, i) => phones.indexOf(p) !== i), 'Duplicated phone numbers').toEqual([]);
    });
});
