import { test, expect } from '../../../fixtures/whatsappChats.fixture';
import { WhatsAppChatsPage } from '../../../pages/WhatsAppChatsPage';
import { openWindow } from '../../../utils/chatsMock';

// ============================================================
//  محادثات واتساب – النافذة خلصت والتاجر بيكتب: الإرسال بيقف والنص مش بيضيع (Alternative 6)
// ============================================================
test.describe('WhatsApp Chats – Window', () => {

    test('the draft is kept when the window expires while typing', async ({ chats, mock, page }) => {
        mock.first.window = openWindow(12);
        await mock.install(page);
        await chats.open();
        await chats.openConversation('عميل تجريبي');
        await chats.messageInput.fill('رسالة لسه متبعتتش');
        await expect(chats.sendButton).toBeEnabled();
        await expect(page.getByText(WhatsAppChatsPage.WINDOW_CLOSED).first()).toBeVisible({ timeout: 25_000 });
        await expect(chats.sendButton).toBeDisabled();
        await expect(chats.messageInput).toHaveValue('رسالة لسه متبعتتش');
        await expect(chats.templateButton).toBeEnabled();
        expect(mock.sent).toEqual([]);
    });
});
