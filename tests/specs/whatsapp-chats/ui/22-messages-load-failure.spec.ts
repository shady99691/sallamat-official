import { test, expect } from '../../../fixtures/whatsappChats.fixture';

// ============================================================
//  محادثات واتساب – فشل تحميل الرسائل ➜ رسالة + "إعادة المحاولة" بترجّع الرسائل (Alternative 9)
// ============================================================
test.describe('WhatsApp Chats – Conversation', () => {

    test('a failed message load can be retried', async ({ chats, mock, page }) => {
        mock.on('GET messages', { status: 500 });
        await mock.install(page);
        await chats.open();
        await chats.row('عميل تجريبي').click();
        await expect(page.getByText('تعذر تحميل المحتوى. يرجى المحاولة مرة أخرى').first()).toBeVisible({ timeout: 30_000 });
        mock.off('GET messages');
        await chats.chat.getByRole('button', { name: 'إعادة المحاولة' }).click();
        await expect(chats.bubbles.first()).toBeVisible();
    });
});
