import { test, expect } from '../../../fixtures/whatsappChats.fixture';
import { ChatsMock, mockConversation } from '../../../utils/chatsMock';

// ============================================================
//  محادثات واتساب – النزول في القائمة بيحمّل باقي المحادثات
// ============================================================
test.describe('WhatsApp Chats – List', () => {

    test('scrolling loads the next page of conversations', async ({ chats, page }) => {
        const mock = new ChatsMock({ conversations: Array.from({ length: 25 }, (_, i) => mockConversation({ name: `عميل رقم ${i + 1}`, phone: `+2010000001${String(i).padStart(2, '0')}` })) });
        await mock.install(page);
        await chats.open();
        await expect(chats.rows.first()).toBeVisible();
        await chats.rows.last().scrollIntoViewIfNeeded();
        await expect(chats.rows).toHaveCount(25);
    });
});
