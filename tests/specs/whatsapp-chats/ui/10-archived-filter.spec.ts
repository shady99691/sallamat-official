import { test, expect } from '../../../fixtures/whatsappChats.fixture';
import { ChatsMock, mockConversation } from '../../../utils/chatsMock';

// ============================================================
//  محادثات واتساب – فلتر المؤرشفة، والمؤرشفة مش بتظهر في "الكل" (UC-1 خطوة 7)
// ============================================================
test.describe('WhatsApp Chats – List', () => {

    test('archived conversations show only with the archived filter', async ({ chats, page }) => {
        const mock = new ChatsMock({ conversations: [
            mockConversation({ name: 'محادثة عادية', phone: '+201000000011' }),
            mockConversation({ name: 'محادثة قديمة', phone: '+201000000012', is_archived: true }),
        ] });
        await mock.install(page);
        await chats.open();
        await expect(chats.rows).toHaveCount(1);
        await expect(chats.rows).toContainText('محادثة عادية');
        await chats.pickFilter('غير المؤرشفة', 'المؤرشفة');
        await expect(chats.rows).toHaveCount(1);
        await expect(chats.rows).toContainText('محادثة قديمة');
    });
});
