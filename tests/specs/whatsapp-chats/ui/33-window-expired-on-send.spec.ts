import { test, expect } from '../../../fixtures/whatsappChats.fixture';

// ============================================================
//  محادثات واتساب – السيرفر بيرفض الإرسال لأن النافذة خلصت لحظة التنفيذ (UC-2 Alternative 2)
//  رسالة خطأ واضحة، والنص يفضل محفوظ للتاجر
// ============================================================
test.describe('WhatsApp Chats – Window', () => {

    test('a send refused by the server shows an error and keeps the text', async ({ chats, mock, page }) => {
        const msg = 'انتهت نافذة خدمة العميل. يمكنك متابعة التواصل باستخدام قالب معتمد.';
        mock.on('POST messages/text', { status: 409, body: { key: 'fail', msg, data: { reason: 'window_closed' } } });
        await mock.install(page);
        await chats.open();
        await chats.openConversation('عميل تجريبي');
        await chats.sendText('رسالة متأخرة');
        await expect(page.getByText(msg.slice(0, 25)).first()).toBeVisible();
        await expect(chats.messageInput).toHaveValue('رسالة متأخرة');
        expect(mock.sent).toHaveLength(1);
    });
});
