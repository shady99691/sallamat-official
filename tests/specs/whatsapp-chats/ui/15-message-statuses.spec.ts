import { test, expect } from '../../../fixtures/whatsappChats.fixture';
import { WhatsAppChatsPage } from '../../../pages/WhatsAppChatsPage';
import { mockMessage } from '../../../utils/chatsMock';
import type { MessageStatus } from '../../../utils/chatsTypes';

// ============================================================
//  محادثات واتساب – كل حالات الرسالة الصادرة بتظهر بالاسم الصح، والواردة من غير حالة (UC-1: مؤشر حالة الرسالة)
// ============================================================
test.describe('WhatsApp Chats – Conversation', () => {

    test('every outbound status has its label and inbound messages have none', async ({ chats, mock, page }) => {
        const statuses: MessageStatus[] = ['sent', 'delivered', 'read', 'failed'];
        mock.messages[mock.first.uuid] = [
            mockMessage({ body: 'رسالة واردة' }),
            ...statuses.map((status) => mockMessage({ direction: 'outbound', status, body: `رسالة ${status}` })),
        ];
        await mock.install(page);
        await chats.open();
        await chats.openConversation('عميل تجريبي');
        for (const s of statuses) await expect(chats.bubble(`رسالة ${s}`)).toContainText(WhatsAppChatsPage.STATUS_LABELS[s]);
        await expect(chats.bubble('رسالة واردة').getByRole('button', { name: /تفاصيل الرسالة/ })).toHaveCount(0);
    });
});
