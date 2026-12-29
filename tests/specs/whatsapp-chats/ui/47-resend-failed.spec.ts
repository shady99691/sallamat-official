import { test, expect } from '../../../fixtures/whatsappChats.fixture';
import { mockMessage } from '../../../utils/chatsMock';

// ============================================================
//  محادثات واتساب – "إعادة الإرسال" لرسالة فاشلة (UC-1 / UC-2: زرار إعادة الإرسال)
// ============================================================
test.describe('WhatsApp Chats – Send', () => {

    test('a failed message can be resent once', async ({ chats, mock, page }) => {
        const failed = mockMessage({ direction: 'outbound', body: 'رسالة فشلت', status: 'failed', can_resend: true, error: { code: 131000, description: 'حدث خطأ.' } });
        mock.messages[mock.first.uuid] = [failed];
        await mock.install(page);
        await chats.open();
        await chats.openConversation('عميل تجريبي');
        const resend = chats.chat.getByRole('button', { name: 'إعادة الإرسال' });
        await resend.click();
        await expect.poll(() => mock.sent.map((s) => [s.action, s.uuid])).toEqual([['resend', failed.uuid]]);
        await expect(chats.bubble('رسالة فشلت')).toHaveCount(2);
        await expect(resend).toHaveCount(0);
    });
});
