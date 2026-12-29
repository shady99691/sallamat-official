import { test, expect } from '../../../fixtures/whatsappChats.fixture';

// ============================================================
//  محادثات واتساب – رقم مش عميل في المتجر ➜ "لا توجد بيانات متاحة لهذا العميل"
// ============================================================
test.describe('WhatsApp Chats – Customer', () => {

    test('a number without store data shows the no-data message', async ({ chats, mock, page }) => {
        mock.customer = null;
        await mock.install(page);
        await chats.open();
        await chats.openConversation('عميل تجريبي');
        await chats.chooseAction('عرض تفاصيل العميل');
        await expect(chats.customerPanel).toContainText('لا توجد بيانات متاحة لهذا العميل');
    });
});
