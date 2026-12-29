import { test, expect, listChatTemplates } from '../../../fixtures/whatsappChatsApi.fixture';

// ============================================================
//  محادثات واتساب – القوالب المتاحة للإرسال معتمدة بس (UC-2 خطوة 13)
// ============================================================
test.describe('API – WhatsApp Chats @api', () => {

    test('only approved templates are offered', async ({ api, conversation }) => {
        const templates = await listChatTemplates(api, conversation.uuid, { paginate: 20 });
        expect(templates.length).toBeGreaterThan(0);
        expect(templates.filter((t) => t.status !== 'APPROVED').map((t) => t.name)).toEqual([]);
    });
});
