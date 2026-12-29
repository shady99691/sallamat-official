import { test, expect } from '../../../fixtures/whatsappChats.fixture';

// ============================================================
//  محادثات واتساب – مفيش محادثات خالص ➜ "لا توجد محادثات." (Alternative 4)
// ============================================================
test.describe('WhatsApp Chats – List', () => {

    test('an account without conversations shows the empty state', async ({ chats, mock, page }) => {
        mock.conversations = [];
        await mock.install(page);
        await chats.open();
        await expect(chats.emptyState).toBeVisible();
    });
});
