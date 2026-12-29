import { test, expect, walletUser } from '../../../fixtures/whatsappChats.fixture';

// ============================================================
//  محادثات واتساب – قايمة القوالب المعتمدة والبحث فيها (UC-2 خطوة 13)
// ============================================================
test.describe('WhatsApp Chats – Templates', () => {

    test('approved templates are listed and searchable', async ({ chats, page }) => {
        const c = (await chats.open()).find((x) => x.customer.phone === walletUser.recipientPhone);
        test.skip(!c, `No active conversation with ${walletUser.recipientPhone}`);
        await chats.openConversation(c!.customer.name ?? c!.customer.phone!);
        await chats.openTemplates();
        await expect(chats.dialog.getByRole('heading', { level: 3 }).first()).toBeVisible({ timeout: 15_000 });
        const search = page.waitForResponse((r) => decodeURIComponent(r.url()).includes(`filter[search]=${walletUser.templateName}`));
        await chats.templateSearch.fill(walletUser.templateName);
        await search;
        await expect(chats.dialog.getByRole('heading', { name: walletUser.templateName, exact: true })).toBeVisible();
        await chats.templateSearch.fill('no-such-template-qa');
        await expect(chats.dialog.getByText('لا توجد قوالب.')).toBeVisible();
    });
});
