import { test, expect } from '../../../fixtures/whatsappChats.fixture';

// ============================================================
//  محادثات واتساب – فتح محادثة غير مقروءة بيخليها مقروءة ويقلل العداد (UC-1 خطوة 9)
// ============================================================
test.describe('WhatsApp Chats – Actions', () => {

    test('opening an unread conversation marks it as read', async ({ chats, mock, page }) => {
        Object.assign(mock.first, { is_unread: true, unread_count: 2 });
        await mock.install(page);
        await chats.open();
        await expect(chats.unreadTab).toContainText('1');
        await chats.openConversation('عميل تجريبي');
        await expect.poll(() => mock.actions).toContain('read');
        await expect(chats.unreadTab).not.toContainText('1');
        await expect(chats.rows.first().getByText('2', { exact: true })).toHaveCount(0);
    });
});
