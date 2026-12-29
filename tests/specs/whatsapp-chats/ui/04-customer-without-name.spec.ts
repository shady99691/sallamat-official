import { test, expect } from '../../../fixtures/whatsappChats.fixture';
import { mockConversation } from '../../../utils/chatsMock';

// ============================================================
//  محادثات واتساب – عميل من غير اسم ➜ رقمه بيظهر مكان الاسم (UC-1 خطوة 6)
// ============================================================
test.describe('WhatsApp Chats – List', () => {

    test('the phone number is shown when the customer has no name', async ({ chats, mock, page }) => {
        mock.conversations = [mockConversation({ name: null, phone: '+201055555555' })];
        await mock.install(page);
        await chats.open();
        await expect(chats.rows.first()).toContainText('201055555555');
    });
});
