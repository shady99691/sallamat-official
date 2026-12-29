import { test, expect } from '../../../fixtures/whatsappChats.fixture';

// ============================================================
//  محادثات واتساب – نتيجة الإرسال مش معروفة: "غير مؤكد"، ومفيش إعادة تلقائية (UC-2 Alternative 7)
//  إعادة المحاولة بنفس client_message_id عشان الرسالة متتبعتش مرتين
// ============================================================
test.describe('WhatsApp Chats – Send', () => {

    test('an unconfirmed send is not retried automatically and retries with the same id', async ({ chats, mock, page }) => {
        mock.on('POST messages/text', () => 'abort');
        await mock.install(page);
        await chats.open();
        await chats.openConversation('عميل تجريبي');
        await chats.sendText('رسالة نتيجتها مش معروفة');
        const bubble = chats.bubble('رسالة نتيجتها مش معروفة');
        await expect(bubble).toContainText('غير مؤكد');
        await expect(bubble).not.toContainText('فشل الإرسال');
        await page.waitForTimeout(8_000);   // أطول من دورة الـ polling ➜ نتأكد إن مفيش إعادة لوحدها
        expect(mock.sent, 'The page resent the message by itself').toHaveLength(1);

        mock.off('POST messages/text');
        await chats.chat.getByRole('button', { name: 'إعادة المحاولة' }).click();
        await expect(bubble).toContainText('تم الإرسال');
        await expect(bubble).toHaveCount(1);
        expect(mock.sent).toHaveLength(2);
        expect(mock.sent[1].body.client_message_id).toBe(mock.sent[0].body.client_message_id);
    });
});
