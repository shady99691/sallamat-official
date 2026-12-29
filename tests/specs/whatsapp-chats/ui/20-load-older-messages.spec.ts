import { test, expect } from '../../../fixtures/whatsappChats.fixture';
import { mockMessage } from '../../../utils/chatsMock';

// ============================================================
//  محادثات واتساب – تحميل الرسائل الأقدم لما نطلع لفوق (UC-1: سجل الرسائل)
// ============================================================
test.describe('WhatsApp Chats – Conversation', () => {

    test('older messages load on scroll up, in order and without duplicates', async ({ chats, mock, page }) => {
        mock.messages[mock.first.uuid] = Array.from({ length: 45 }, (_, i) => mockMessage({ body: `رسالة رقم ${i + 1}.`, at: new Date(Date.now() - (60 - i) * 60_000).toISOString() }));
        await mock.install(page);
        await chats.open();
        await chats.openConversation('عميل تجريبي');
        await expect(chats.bubbles).toHaveCount(30);
        await chats.bubbles.first().scrollIntoViewIfNeeded();
        const button = chats.chat.getByRole('button', { name: 'تحميل الرسائل الأقدم' });
        if (await button.isVisible().catch(() => false)) await button.click();
        await expect(chats.bubbles).toHaveCount(45);
        await expect(chats.bubbles.first()).toContainText('رسالة رقم 1.');
        await expect(chats.bubbles.last()).toContainText('رسالة رقم 45.');
    });
});
