import { test, expect } from '../../../fixtures/whatsappChats.fixture';

// ============================================================
//  محادثات واتساب – متغير ناقص في بيانات العميل ➜ التاجر لازم يكمّله قبل الإرسال (UC-2 خطوة 17)
// ============================================================
test.describe('WhatsApp Chats – Templates', () => {

    test('missing variable values must be filled before sending', async ({ chats, mock, page }) => {
        const missing = [{ key: 'order_number', label: 'رقم الطلب' }];
        const base = mock.preview;
        mock.on('POST preview', (_route, body) => {
            const value = body?.values?.order_number;
            return { status: 200, body: { key: 'success', msg: '', data: { template: mock.templates[0], preview: { ...base, body: `طلبك رقم ${value || '…'}`, missing: value ? [] : missing, can_send: !!value } } } };
        });
        await mock.install(page);
        await chats.open();
        await chats.openConversation('عميل تجريبي');
        await chats.openTemplates();
        await chats.selectTemplate('order_update');
        await expect(chats.dialog.getByText('أكمل البيانات غير المتوفرة للعميل')).toBeVisible();
        await expect(chats.sendTemplateButton).toBeDisabled();
        await chats.dialog.getByLabel('رقم الطلب').fill('QA-77');
        await expect(chats.dialog).toContainText('طلبك رقم QA-77');
        await expect(chats.sendTemplateButton).toBeEnabled();
    });
});
