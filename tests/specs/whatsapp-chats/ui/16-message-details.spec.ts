import { test, expect } from '../../../fixtures/whatsappChats.fixture';
import { mockMessage } from '../../../utils/chatsMock';

// ============================================================
//  محادثات واتساب – تفاصيل الرسالة: الحالة وأوقاتها، ومن غير وقت قراءة لو حدث القراءة موصلش (UC-1 خطوة 10)
// ============================================================
test.describe('WhatsApp Chats – Conversation', () => {

    test('message details show the available times only', async ({ chats, mock, page }) => {
        mock.messages[mock.first.uuid] = [mockMessage({
            direction: 'outbound', body: 'رسالة متسلمة', status: 'delivered',
            timeline: { sent_at: '2026-12-29T10:15:00+02:00', delivered_at: '2026-12-29T10:16:00+02:00', read_at: null, failed_at: null },
        })];
        await mock.install(page);
        await chats.open();
        await chats.openConversation('عميل تجريبي');
        await chats.openMessageDetails(chats.bubble('رسالة متسلمة'));
        await expect(chats.dialog).toContainText('تم التسليم');
        await expect(chats.dialog).toContainText('وقت الإرسال');
        await expect(chats.dialog).toContainText('2026-12-29 10:15');
        await expect(chats.dialog).toContainText('2026-12-29 10:16');
        await expect(chats.dialog).not.toContainText('تمت القراءة');
        await expect(chats.dialog).not.toContainText('وقت الفشل');
    });
});
