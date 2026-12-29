import { test, expect } from '../../../fixtures/whatsappChats.fixture';

// ============================================================
//  محادثات واتساب – صورة أكبر من 5 ميجا ➜ "حجم الملف يتجاوز الحد المسموح." (UC-2 Alternative 5)
// ============================================================
test.describe('WhatsApp Chats – Attachments', () => {

    test('an image above 5 MB is rejected', async ({ chats, mock, page }) => {
        await mock.install(page);
        await chats.open();
        await chats.openConversation('عميل تجريبي');
        await chats.fileInput.setInputFiles({ name: 'big.png', mimeType: 'image/png', buffer: Buffer.alloc(5 * 1024 * 1024 + 1) });
        await expect(page.getByText('حجم الملف يتجاوز الحد المسموح.')).toBeVisible();
        await expect(chats.sendButton).toBeDisabled();
        expect(mock.sent).toEqual([]);
    });
});
