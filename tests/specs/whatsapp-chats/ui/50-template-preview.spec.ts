import { test, expect, walletUser } from '../../../fixtures/whatsappChats.fixture';

// ============================================================
//  محادثات واتساب – معاينة القالب ببيانات العميل الفعلية (UC-2 خطوة 16)
// ============================================================
test.describe('WhatsApp Chats – Templates', () => {

    test('the preview shows the customer data instead of variables', async ({ chats, page }) => {
        const c = (await chats.open()).find((x) => x.customer.phone === walletUser.recipientPhone);
        test.skip(!c, `No active conversation with ${walletUser.recipientPhone}`);
        await chats.openConversation(c!.customer.name ?? c!.customer.phone!);
        await chats.openTemplates();
        await chats.templateSearch.fill(walletUser.templateName);
        const res = page.waitForResponse((r) => r.url().endsWith('/preview') && r.ok());
        await chats.selectTemplate(walletUser.templateName);
        const { preview } = (await (await res).json()).data;
        await expect(chats.dialog).toContainText(preview.body);
        if (!preview.missing.length) await expect(chats.sendTemplateButton).toBeEnabled();
        await chats.dialog.getByRole('button', { name: 'إلغاء', exact: true }).click();
        await expect(chats.sendTemplateButton).toBeHidden();
    });
});
