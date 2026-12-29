import { test, expect } from '../../../fixtures/whatsappChats.fixture';

// ============================================================
//  محادثات واتساب – الضغط المتكرر أثناء الإرسال ➜ طلب واحد بس (UC-2: Sending indicator)
// ============================================================
test.describe('WhatsApp Chats – Send', () => {

    test('repeated clicks while sending create one message', async ({ chats, mock, page }) => {
        await mock.install(page);
        await chats.open();
        await chats.openConversation('عميل تجريبي');
        let release = false;
        await page.route(/\/messages\/text$/, async (route) => {
            while (!release) await new Promise((r) => setTimeout(r, 100));
            await route.fallback();
        });
        await chats.messageInput.fill('رسالة واحدة بس');
        await chats.sendButton.dblclick();
        await expect(chats.sendButton).toBeDisabled();
        await expect(chats.chat.getByText(/جاري ال[إا]رسال|جاري إرسال/).first()).toBeVisible();
        release = true;
        await expect(chats.bubble('رسالة واحدة بس')).toContainText('تم الإرسال');
        expect(mock.sent).toHaveLength(1);
    });
});
