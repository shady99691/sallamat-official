import { test, expect } from '../../../fixtures/whatsappChats.fixture';

// ============================================================
//  محادثات واتساب – "تحديد كغير مقروءة" (UC-1 خطوة 14)
// ============================================================
test.describe('WhatsApp Chats – Actions', () => {

    test('mark as unread shows the message and updates the counter', async ({ chats, mock, page }) => {
        await mock.install(page);
        await chats.open();
        await chats.openConversation('عميل تجريبي');
        await chats.chooseAction('تحديد كغير مقروءة');
        await expect(page.getByText('تم تحديث حالة المحادثة.')).toBeVisible();
        expect(mock.actions.at(-1)).toBe('unread');
        await expect(chats.unreadTab).toContainText('1');
    });
});
