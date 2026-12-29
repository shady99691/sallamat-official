import { test, expect } from '../../../fixtures/whatsappChats.fixture';

// ============================================================
//  محادثات واتساب – زرار الإرسال مقفول لو الرسالة فاضية أو مسافات بس (UC-2 خطوة 7)
// ============================================================
test.describe('WhatsApp Chats – Send', () => {

    test('send is disabled for an empty or spaces-only message', async ({ chats, mock, page }) => {
        await mock.install(page);
        await chats.open();
        await chats.openConversation('عميل تجريبي');
        await expect(chats.sendButton).toBeDisabled();
        await chats.messageInput.fill('     ');
        await expect(chats.sendButton).toBeDisabled();
        await chats.messageInput.press('Enter');
        await chats.messageInput.fill('أهلا');
        await expect(chats.sendButton).toBeEnabled();
        expect(mock.sent).toEqual([]);
    });
});
