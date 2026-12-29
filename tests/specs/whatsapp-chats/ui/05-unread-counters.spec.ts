import { test, expect } from '../../../fixtures/whatsappChats.fixture';
import { ChatsMock, mockConversation } from '../../../utils/chatsMock';

// ============================================================
//  محادثات واتساب – عدد الرسائل غير المقروءة منفصل عن عدد المحادثات غير المقروءة (UC-1 خطوة 5)
//  محادثتين غير مقروءين: واحدة فيها 3 رسايل والتانية 4 ➜ عداد التبويب 2، وكل محادثة بعددها
// ============================================================
test.describe('WhatsApp Chats – List', () => {

    test('message and conversation counters are separate', async ({ chats, page }) => {
        const mock = new ChatsMock({ conversations: [
            mockConversation({ name: 'عميل أول', phone: '+201000000011', is_unread: true, unread_count: 3 }),
            mockConversation({ name: 'عميل تاني', phone: '+201000000012', is_unread: true, unread_count: 4 }),
            mockConversation({ name: 'عميل مقروء', phone: '+201000000013' }),
        ] });
        await mock.install(page);
        await chats.open();
        await expect(chats.unreadTab).toContainText('2');
        await expect(chats.row('عميل أول').getByText('3', { exact: true })).toBeVisible();
        await expect(chats.row('عميل تاني').getByText('4', { exact: true })).toBeVisible();
    });
});
