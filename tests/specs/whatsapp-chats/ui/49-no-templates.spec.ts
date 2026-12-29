import { test, expect } from '../../../fixtures/whatsappChats.fixture';

// ============================================================
//  محادثات واتساب – مفيش قوالب معتمدة ➜ رسالة + الرجوع للمحادثة (UC-2 Alternative 3)
// ============================================================
test.describe('WhatsApp Chats – Templates', () => {

    test('without approved templates the message and the way back are shown', async ({ chats, mock, page }) => {
        mock.templates = [];
        await mock.install(page);
        await chats.open();
        await chats.openConversation('عميل تجريبي');
        await chats.templateButton.click();
        await expect(chats.dialog.getByText('لا توجد قوالب معتمدة متاحة للإرسال.')).toBeVisible();
        await chats.dialog.getByRole('button', { name: 'العودة إلى المحادثة' }).click();
        await expect(page.getByText('لا توجد قوالب معتمدة متاحة للإرسال.')).toBeHidden();
        await expect(chats.messageInput).toBeVisible();
    });
});
