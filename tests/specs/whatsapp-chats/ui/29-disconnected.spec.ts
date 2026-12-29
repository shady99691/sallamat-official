import { test, expect } from '../../../fixtures/whatsappChats.fixture';
import { WhatsAppChatsPage } from '../../../pages/WhatsAppChatsPage';

// ============================================================
//  محادثات واتساب – الحساب غير متصل: المحادثات بتفضل ظاهرة والإرسال مقفول و"إعادة الاتصال" ظاهر (Alternative 1)
// ============================================================
test.describe('WhatsApp Chats – Connection', () => {

    test('a disconnected account keeps the chats but blocks sending', async ({ chats, mock, page }) => {
        mock.connected = false;
        await mock.install(page);
        await chats.open();
        await expect(page.getByText(WhatsAppChatsPage.DISCONNECTED).first()).toBeVisible();
        await expect(page.getByText('غير متصل:', { exact: true })).toBeVisible();
        await chats.openConversation('عميل تجريبي');
        await expect(chats.messageInput).toBeDisabled();
        await expect(chats.attachButton).toBeDisabled();
        await expect(chats.templateButton).toBeDisabled();
        await expect(chats.sendButton).toBeDisabled();
        await page.getByRole('button', { name: 'إعادة الاتصال' }).or(page.getByRole('link', { name: 'إعادة الاتصال' })).first().click();
        await expect(page).not.toHaveURL(/\/whatsapp-chats/);
    });
});
