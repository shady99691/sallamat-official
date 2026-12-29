import { test, expect } from '../../../fixtures/whatsappChats.fixture';

// ============================================================
//  محادثات واتساب – القالب بقى مش معتمد قبل الإرسال ➜ مرفوض برسالة واضحة (UC-2 Alternative 4)
// ============================================================
test.describe('WhatsApp Chats – Templates', () => {

    test('a template that is no longer approved is refused with a message', async ({ chats, mock, page }) => {
        const msg = 'القالب المختار غير متاح للإرسال حاليًا. يرجى اختيار قالب آخر.';
        mock.on('POST messages/template', { status: 409, body: { key: 'fail', msg, data: { reason: 'template_unavailable' } } });
        await mock.install(page);
        await chats.open();
        await chats.openConversation('عميل تجريبي');
        await chats.openTemplates();
        await chats.selectTemplate('order_update');
        await chats.sendTemplateButton.click();
        await expect(page.getByText(msg).first()).toBeVisible();
        await expect(chats.bubble('مرحبا عميل تجريبي')).toHaveCount(0);
    });
});
