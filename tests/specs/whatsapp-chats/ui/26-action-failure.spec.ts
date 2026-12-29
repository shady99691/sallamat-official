import { test, expect } from '../../../fixtures/whatsappChats.fixture';

// ============================================================
//  محادثات واتساب – فشل الأرشفة ➜ رسالة خطأ والمحادثة تفضل مكانها
// ============================================================
test.describe('WhatsApp Chats – Actions', () => {

    test('a failed archive shows an error and keeps the conversation', async ({ chats, mock, page }) => {
        mock.on('POST archive', { status: 500 });
        await mock.install(page);
        await chats.open();
        await chats.openConversation('عميل تجريبي');
        await chats.chooseAction('أرشفة المحادثة');
        await expect(page.getByText('تعذر تنفيذ الإجراء. يرجى المحاولة مرة أخرى.')).toBeVisible();
        await expect(chats.row('عميل تجريبي')).toBeVisible();
    });
});
