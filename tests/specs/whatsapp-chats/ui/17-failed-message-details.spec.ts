import { test, expect } from '../../../fixtures/whatsappChats.fixture';
import { mockMessage } from '../../../utils/chatsMock';

// ============================================================
//  محادثات واتساب – تفاصيل رسالة فاشلة: وقت الفشل وسببه وكود الخطأ (UC-1: تفاصيل الرسالة)
// ============================================================
test.describe('WhatsApp Chats – Conversation', () => {

    test('failed message details show the failure time, reason and code', async ({ chats, mock, page }) => {
        mock.messages[mock.first.uuid] = [mockMessage({
            direction: 'outbound', body: 'رسالة فاشلة', status: 'failed',
            timeline: { sent_at: null, delivered_at: null, read_at: null, failed_at: '2026-12-29T10:20:00+02:00' },
            error: { code: 131026, description: 'تعذر تسليم الرسالة.' },
        })];
        await mock.install(page);
        await chats.open();
        await chats.openConversation('عميل تجريبي');
        await chats.openMessageDetails(chats.bubble('رسالة فاشلة'));
        await expect(chats.dialog).toContainText('فشل الإرسال');
        await expect(chats.dialog).toContainText('2026-12-29 10:20');
        await expect(chats.dialog).toContainText('تعذر تسليم الرسالة.');
        await expect(chats.dialog).toContainText('131026');
    });
});
