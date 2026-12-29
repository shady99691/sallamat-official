import { test, expect } from '../../../fixtures/whatsappChats.fixture';

// ============================================================
//  محادثات واتساب – محادثة على رقم واتساب قديم: قراءة بس ومفيش إرسال
// ============================================================
test.describe('WhatsApp Chats – Conversation', () => {

    test('a conversation of another connected number is read-only', async ({ chats, mock, page }) => {
        mock.first.is_read_only = true;
        await mock.install(page);
        await chats.open();
        await chats.openConversation('عميل تجريبي');
        await expect(chats.chat.getByText('هذه المحادثة تخص رقم واتساب آخر غير المرتبط حاليًا، ويمكن قراءتها فقط.')).toBeVisible();
        await expect(chats.messageInput).toBeDisabled();
        await expect(chats.templateButton).toBeDisabled();
    });
});
