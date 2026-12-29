import { test, expect } from '../../../fixtures/whatsappChats.fixture';

// ============================================================
//  محادثات واتساب – نص أطول من 4096 حرف ➜ تنبيه بالعدد والإرسال مقفول (UC-2 خطوة 7)
// ============================================================
test.describe('WhatsApp Chats – Send', () => {

    test('a text above 4096 characters cannot be sent', async ({ chats, mock, page }) => {
        await mock.install(page);
        await chats.open();
        await chats.openConversation('عميل تجريبي');
        await chats.messageInput.fill('a'.repeat(4096));
        await expect(chats.sendButton).toBeEnabled();
        await chats.messageInput.fill('a'.repeat(4097));
        await expect(chats.sendButton).toBeDisabled();
        await expect(chats.chat.getByRole('alert')).toContainText('4097 / 4096');
    });
});
