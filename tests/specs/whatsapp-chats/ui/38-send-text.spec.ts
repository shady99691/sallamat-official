import { test, expect } from '../../../fixtures/whatsappChats.fixture';

// ============================================================
//  محادثات واتساب – إرسال رسالة نصية (الإرسال نفسه محاكاة) (UC-2 خطوة 6 ➜ 11)
//  الطلب فيه النص و client_message_id، والرسالة بتظهر مرة واحدة بحالتها والحقل بيفضى
// ============================================================
test.describe('WhatsApp Chats – Send', () => {

    test('a text message is sent once and shown in the chat', { tag: '@smoke' }, async ({ chats, mock, page }) => {
        await mock.install(page);
        await chats.open();
        await chats.openConversation('عميل تجريبي');
        await chats.sendText('أهلا بيك من التيست');
        await expect(chats.bubble('أهلا بيك من التيست')).toContainText('تم الإرسال');
        await expect(chats.bubble('أهلا بيك من التيست')).toHaveCount(1);
        await expect(chats.messageInput).toHaveValue('');
        expect(mock.sent).toHaveLength(1);
        expect(mock.sent[0]).toMatchObject({ action: 'messages/text', uuid: mock.first.uuid, body: { body: 'أهلا بيك من التيست' } });
        expect(mock.sent[0].body.client_message_id).toMatch(/^[0-9a-f-]{36}$/);
    });
});
