import { test, expect } from '../../../fixtures/whatsappChats.fixture';
import { mockMessage } from '../../../utils/chatsMock';

// ============================================================
//  محادثات واتساب – مرفق مش راضي يتحمّل ➜ رسالة على المرفق بس، وباقي المحادثة سليمة (Alternative 9)
// ============================================================
test.describe('WhatsApp Chats – Conversation', () => {

    test('a broken attachment shows an error without affecting other messages', async ({ chats, mock, page }) => {
        mock.messages[mock.first.uuid] = [
            mockMessage({ body: 'رسالة سليمة' }),
            mockMessage({ type: 'image', body: null, media: { status: 'stored', mime: 'image/png', file_name: 'broken.png', size: 1000, url: null } }),
        ];
        mock.on('GET media', { status: 500 });
        await mock.install(page);
        await chats.open();
        await chats.openConversation('عميل تجريبي');
        await expect(chats.chat.getByText(/تعذر تحميل (المرفق|المحتوى)/).first()).toBeVisible({ timeout: 20_000 });
        await expect(chats.bubble('رسالة سليمة')).toBeVisible();
    });
});
