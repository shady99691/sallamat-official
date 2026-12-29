import { test, expect, walletUser } from '../../../fixtures/whatsappChats.fixture';

// ============================================================
//  محادثات واتساب – أرشفة وإلغاء أرشفة على الـ backend الحقيقي (UC-1 خطوة 14 و 17)
//  المحادثة بترجع زي ما كانت في آخر التيست
// ============================================================
test.describe('WhatsApp Chats – Actions', () => {

    test('archive then unarchive the test conversation', async ({ chats, page }) => {
        const c = (await chats.open()).find((x) => x.customer.phone === walletUser.recipientPhone);
        test.skip(!c, `No active conversation with ${walletUser.recipientPhone}`);
        const name = c!.customer.name ?? c!.customer.phone!;
        await chats.openConversation(name);
        await chats.chooseAction('أرشفة المحادثة');
        try {
            await expect(page.getByText('تمت أرشفة المحادثة.')).toBeVisible();
            await expect(chats.row(name)).toHaveCount(0);
        } finally {
            await chats.open(c!.uuid);
            await chats.chooseAction('إلغاء أرشفة المحادثة');
            await expect(page.getByText('تم إلغاء أرشفة المحادثة.')).toBeVisible();
        }
        await chats.open();
        await expect(chats.row(name).first()).toBeVisible();
    });
});
