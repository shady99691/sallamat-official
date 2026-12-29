import { test, expect } from '../../../fixtures/whatsappChats.fixture';

// ============================================================
//  محادثات واتساب – إرسال ملف مع وصف (الإرسال نفسه محاكاة) (UC-2 خطوة 6)
// ============================================================
test.describe('WhatsApp Chats – Attachments', () => {

    test('a file is sent with its caption', async ({ chats, mock, page }) => {
        await mock.install(page);
        await chats.open();
        await chats.openConversation('عميل تجريبي');
        await chats.fileInput.setInputFiles({ name: 'invoice.txt', mimeType: 'text/plain', buffer: Buffer.from('qa invoice') });
        await expect(chats.chat.locator('form, div').getByText('invoice.txt').first()).toBeVisible();
        await chats.sendText('الفاتورة بتاعتك');
        await expect.poll(() => mock.sent.length).toBe(1);
        expect(mock.sent[0].action).toBe('messages/media');
        await expect(chats.bubble('invoice.txt')).toHaveCount(1);
        await expect(chats.messageInput).toHaveValue('');
    });
});
