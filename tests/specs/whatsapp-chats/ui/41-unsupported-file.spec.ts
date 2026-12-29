import { test, expect } from '../../../fixtures/whatsappChats.fixture';

// ============================================================
//  محادثات واتساب – نوع ملف مش مدعوم ➜ "نوع الملف غير مدعوم." ومش بيترفق (UC-2 Alternative 5)
// ============================================================
test.describe('WhatsApp Chats – Attachments', () => {

    test('an unsupported file type is rejected with the reason', async ({ chats, mock, page }) => {
        await mock.install(page);
        await chats.open();
        await chats.openConversation('عميل تجريبي');
        await chats.fileInput.setInputFiles({ name: 'qa-test.exe', mimeType: 'application/x-msdownload', buffer: Buffer.from('MZ') });
        await expect(page.getByText('نوع الملف غير مدعوم.')).toBeVisible();
        await expect(page.getByText(/الأنواع المدعومة/)).toBeVisible();
        await expect(chats.sendButton).toBeDisabled();
        expect(mock.sent).toEqual([]);
    });
});
