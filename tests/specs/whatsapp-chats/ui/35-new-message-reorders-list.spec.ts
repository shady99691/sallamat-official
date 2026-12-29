import { test, expect } from '../../../fixtures/whatsappChats.fixture';
import { ChatsMock, mockConversation } from '../../../utils/chatsMock';

// ============================================================
//  محادثات واتساب – رسالة جديدة بتطلّع المحادثة لأول القائمة وتزوّد العداد (UC-1 خطوة 15)
// ============================================================
test.describe('WhatsApp Chats – Live', () => {

    test('a new message moves its conversation to the top and updates the counter', async ({ chats, page }) => {
        test.slow();
        const old = mockConversation({ name: 'عميل قديم', phone: '+201000000012' });
        old.last_message!.at = new Date(Date.now() - 3600_000).toISOString();
        const mock = new ChatsMock({ conversations: [mockConversation({ name: 'عميل حديث', phone: '+201000000011' }), old] });
        await mock.install(page);
        await chats.open();
        await expect(chats.rows.first()).toContainText('عميل حديث');
        mock.pushUpdate({ conversations: [{ ...old, is_unread: true, unread_count: 1, last_message: { ...old.last_message!, preview: 'رد جديد', at: new Date().toISOString() } }] });
        await expect(chats.rows.first()).toContainText('عميل قديم', { timeout: 40_000 });
        await expect(chats.rows.first()).toContainText('رد جديد');
        await expect(chats.unreadTab).toContainText('1');
    });
});
