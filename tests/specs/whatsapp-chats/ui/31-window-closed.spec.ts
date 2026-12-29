import { test, expect } from '../../../fixtures/whatsappChats.fixture';
import { WhatsAppChatsPage } from '../../../pages/WhatsAppChatsPage';
import { closedWindow } from '../../../utils/chatsMock';

// ============================================================
//  محادثات واتساب – خارج نافذة الـ 24 ساعة: الرسالة الحرة والمرفقات مقفولين والقالب متاح (UC-1 خطوة 11 / Alternative 5)
// ============================================================
test.describe('WhatsApp Chats – Window', () => {

    test('outside the window only templates can be sent', async ({ chats, mock, page }) => {
        mock.first.window = closedWindow();
        await mock.install(page);
        await chats.open();
        await chats.openConversation('عميل تجريبي');
        await expect(chats.chat).toContainText('خارج نافذة الـ 24 ساعة');
        await expect(chats.chat.getByText(WhatsAppChatsPage.WINDOW_CLOSED).first()).toBeVisible();
        await expect(chats.messageInput).toBeDisabled();
        await expect(chats.emojiButton).toBeDisabled();
        await expect(chats.attachButton).toBeDisabled();
        await expect(chats.sendButton).toBeDisabled();
        await expect(chats.templateButton).toBeEnabled();
    });
});
