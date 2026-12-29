import { test, expect } from '../../../fixtures/whatsappChats.fixture';

// ============================================================
//  محادثات واتساب – إزالة المرفق قبل الإرسال
// ============================================================
test.describe('WhatsApp Chats – Attachments', () => {

    test('an attachment can be removed before sending', async ({ chats, mock, page }) => {
        await mock.install(page);
        await chats.open();
        await chats.openConversation('عميل تجريبي');
        await chats.fileInput.setInputFiles({ name: 'wrong-file.txt', mimeType: 'text/plain', buffer: Buffer.from('qa') });
        await expect(chats.sendButton).toBeEnabled();
        await chats.chat.getByRole('button', { name: 'إزالة المرفق' }).click();
        await expect(chats.chat.getByText('wrong-file.txt')).toHaveCount(0);
        await expect(chats.sendButton).toBeDisabled();
    });
});
