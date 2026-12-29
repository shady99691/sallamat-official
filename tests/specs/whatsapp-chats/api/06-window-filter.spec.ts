import { test, expect, listConversations } from '../../../fixtures/whatsappChatsApi.fixture';

// ============================================================
//  محادثات واتساب – فلتر نافذة الـ 24 ساعة: open / closed (UC-1 خطوة 7)
// ============================================================
test.describe('API – WhatsApp Chats @api', () => {

    for (const [value, isOpen] of [['open', true], ['closed', false]] as const) {
        test(`window filter "${value}" returns matching conversations only`, async ({ api, conversation }) => {
            const rows = await listConversations(api, { 'filter[window]': value, 'filter[archived]': conversation.is_archived ? 1 : 0, paginate: 50 });
            expect(rows.every((c) => c.window.is_open === isOpen)).toBe(true);
            expect(rows.some((c) => c.uuid === conversation.uuid)).toBe(conversation.window.is_open === isOpen);
        });
    }
});
