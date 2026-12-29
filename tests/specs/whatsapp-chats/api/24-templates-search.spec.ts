import { test, expect, listChatTemplates, walletUser } from '../../../fixtures/whatsappChatsApi.fixture';

// ============================================================
//  محادثات واتساب – البحث عن قالب بالاسم (UC-2 خطوة 13)
// ============================================================
test.describe('API – WhatsApp Chats @api', () => {

    test('template search returns matching names only', async ({ api, conversation }) => {
        const found = await listChatTemplates(api, conversation.uuid, { 'filter[search]': walletUser.templateName });
        expect(found.map((t) => t.name)).toContain(walletUser.templateName);
        expect(found.every((t) => `${t.name} ${t.meta_name}`.toLowerCase().includes(walletUser.templateName.toLowerCase()))).toBe(true);
        expect(await listChatTemplates(api, conversation.uuid, { 'filter[search]': 'no-such-template-qa' })).toEqual([]);
    });
});
