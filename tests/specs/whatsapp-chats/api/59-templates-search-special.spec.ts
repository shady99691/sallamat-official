import { test, expect, listChatTemplates, walletUser } from '../../../fixtures/whatsappChatsApi.fixture';

// ============================================================
//  محادثات واتساب – بحث القوالب: الحروف الكبيرة والصغيرة زي بعض، والـ % حرف عادي مش wildcard
// ============================================================
test.describe('API – WhatsApp Chats @api', () => {

    test('template search ignores letter case', async ({ api, conversation }) => {
        const found = await listChatTemplates(api, conversation.uuid, { 'filter[search]': walletUser.templateName.toUpperCase() });
        expect(found.map((t) => t.name)).toContain(walletUser.templateName);
    });

    test('template search treats % as plain text', async ({ api, conversation }) => {
        const found = await listChatTemplates(api, conversation.uuid, { 'filter[search]': '%' });
        expect(found.filter((t) => !`${t.name} ${t.meta_name}`.includes('%'))).toEqual([]);
    });
});
