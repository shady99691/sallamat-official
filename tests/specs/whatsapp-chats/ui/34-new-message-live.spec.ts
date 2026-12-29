import { test, expect } from '../../../fixtures/whatsappChats.fixture';
import { mockMessage } from '../../../utils/chatsMock';

// ============================================================
//  محادثات واتساب – رسالة جديدة بتظهر في المحادثة المفتوحة من غير reload (UC-1 خطوة 15 و 16 / Alternative 7)
// ============================================================
test.describe('WhatsApp Chats – Live', () => {

    test('a new inbound message appears without reloading', async ({ chats, mock, page }) => {
        await mock.install(page);
        await chats.open();
        await chats.openConversation('عميل تجريبي');
        const m = mockMessage({ body: 'رسالة جديدة حالا', at: new Date().toISOString() });
        mock.messages[mock.first.uuid].push(m);
        mock.pushUpdate({ messages: [m], conversations: [{ ...mock.first, last_message: { ...mock.first.last_message!, preview: m.body, at: m.at } }] });
        await expect(chats.bubble('رسالة جديدة حالا')).toBeVisible({ timeout: 25_000 });
        await expect(chats.rows.first()).toContainText('رسالة جديدة حالا');
    });
});
