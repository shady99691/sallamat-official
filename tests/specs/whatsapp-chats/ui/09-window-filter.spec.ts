import { test, expect } from '../../../fixtures/whatsappChats.fixture';
import { ChatsMock, closedWindow, mockConversation } from '../../../utils/chatsMock';

// ============================================================
//  محادثات واتساب – فلتر حالة النافذة: داخل / خارج (UC-1 خطوة 7)
// ============================================================
test.describe('WhatsApp Chats – List', () => {

    for (const [option, value, name] of [['داخل النافذة', 'open', 'عميل جوه النافذة'], ['خارج النافذة', 'closed', 'عميل بره النافذة']] as const) {
        test(`window filter "${value}" lists matching conversations only`, async ({ chats, page }) => {
            const mock = new ChatsMock({ conversations: [
                mockConversation({ name: 'عميل جوه النافذة', phone: '+201000000011' }),
                mockConversation({ name: 'عميل بره النافذة', phone: '+201000000012', window: closedWindow() }),
            ] });
            await mock.install(page);
            await chats.open();
            const res = chats.waitForList((u) => u.searchParams.get('filter[window]') === value);
            await chats.pickFilter('حالة النافذة', option);
            await res;
            await expect(chats.rows).toHaveCount(1);
            await expect(chats.rows).toContainText(name);
        });
    }
});
