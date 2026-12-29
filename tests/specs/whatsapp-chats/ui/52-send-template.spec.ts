import { test, expect } from '../../../fixtures/whatsappChats.fixture';
import { closedWindow } from '../../../utils/chatsMock';

// ============================================================
//  محادثات واتساب – إرسال قالب والنافذة مقفولة (الإرسال نفسه محاكاة) (UC-2 خطوة 19 ➜ 21)
//  القالب مش بيفتح النافذة ➜ الرسالة الحرة تفضل مقفولة
// ============================================================
test.describe('WhatsApp Chats – Templates', () => {

    test('a template is sent outside the window and does not open it', async ({ chats, mock, page }) => {
        mock.first.window = closedWindow();
        await mock.install(page);
        await chats.open();
        await chats.openConversation('عميل تجريبي');
        await chats.openTemplates();
        await chats.selectTemplate('order_update');
        await chats.sendTemplateButton.click();
        await expect(chats.bubble('مرحبا عميل تجريبي')).toContainText('قالب: order_update');
        expect(mock.sent).toHaveLength(1);
        expect(mock.sent[0]).toMatchObject({ action: 'messages/template', body: { template_id: 1 } });
        await expect(chats.messageInput).toBeDisabled();
        await expect(chats.chat).toContainText('خارج نافذة الـ 24 ساعة');
    });
});
