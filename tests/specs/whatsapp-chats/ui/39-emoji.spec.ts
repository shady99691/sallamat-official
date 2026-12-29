import { test, expect } from '../../../fixtures/whatsappChats.fixture';

// ============================================================
//  محادثات واتساب – إضافة Emoji للرسالة (UC-2: Emoji Picker)
// ============================================================
test.describe('WhatsApp Chats – Send', () => {

    test('an emoji is added to the message text', async ({ chats, mock, page }) => {
        await mock.install(page);
        await chats.open();
        await chats.openConversation('عميل تجريبي');
        await chats.messageInput.fill('شكرا ');
        await chats.emojiButton.click();
        await page.getByRole('dialog').getByRole('button', { name: '🎉' }).or(page.getByRole('dialog').getByText('🎉', { exact: true })).first().click();
        await expect(chats.messageInput).toHaveValue('شكرا 🎉');
    });
});
