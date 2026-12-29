import { test, expect } from '../../../fixtures/whatsappChats.fixture';
import { ChatsMock, mockConversation } from '../../../utils/chatsMock';

// ============================================================
//  محادثات واتساب – تبويب "غير مقروءة" بيعرض غير المقروءة بس، و"الكل" بيرجّع الكل (UC-1 خطوة 4 و 7)
// ============================================================
test.describe('WhatsApp Chats – List', () => {

    test('the unread tab filters the list', async ({ chats, page }) => {
        const mock = new ChatsMock({ conversations: [
            mockConversation({ name: 'محادثة جديدة', phone: '+201000000011', is_unread: true, unread_count: 1 }),
            mockConversation({ name: 'محادثة مقروءة', phone: '+201000000012' }),
        ] });
        await mock.install(page);
        await chats.open();
        await expect(chats.rows).toHaveCount(2);
        await chats.unreadTab.click();
        await expect(chats.rows).toHaveCount(1);
        await expect(chats.rows).toContainText('محادثة جديدة');
        await chats.allTab.click();
        await expect(chats.rows).toHaveCount(2);
    });
});
