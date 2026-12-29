import { test, expect } from '../../../fixtures/whatsappChats.fixture';
import { mockMessage } from '../../../utils/chatsMock';

// ============================================================
//  محادثات واتساب – حالة الرسالة بتتحدث لوحدها: تم الإرسال ➜ التسليم ➜ القراءة، ومن غير تكرار (UC-2 Alternative 9)
// ============================================================
test.describe('WhatsApp Chats – Live', () => {

    test('status events update the same message without duplicating it', async ({ chats, mock, page }) => {
        const m = mockMessage({ direction: 'outbound', body: 'رسالة بتتابع حالتها' });
        mock.messages[mock.first.uuid] = [m];
        await mock.install(page);
        await chats.open();
        await chats.openConversation('عميل تجريبي');
        const bubble = chats.bubble('رسالة بتتابع حالتها');
        await expect(bubble).toContainText('تم الإرسال');
        mock.pushStatus(m, 'delivered');
        await expect(bubble).toContainText('تم التسليم', { timeout: 25_000 });
        mock.pushStatus(m, 'read');
        mock.pushStatus(m, 'read');
        await expect(bubble).toContainText('تمت القراءة', { timeout: 25_000 });
        await expect(bubble).toHaveCount(1);
    });
});
