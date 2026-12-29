import { test, expect, walletUser } from '../../../fixtures/whatsappChats.fixture';

// ============================================================
//  محادثات واتساب – البحث بالاسم وبجزء من الرقم (UC-1 خطوة 7)
// ============================================================
test.describe('WhatsApp Chats – List', () => {

    test('search by name and by part of the phone finds the conversation', async ({ chats }) => {
        const target = (await chats.open()).find((c) => c.customer.phone === walletUser.recipientPhone);
        test.skip(!target, `No active conversation with ${walletUser.recipientPhone}`);
        for (const term of [target!.customer.name, walletUser.recipientPhone.slice(-7)].filter(Boolean) as string[]) {
            expect((await chats.search(term)).map((c) => c.uuid), `Search "${term}"`).toContain(target!.uuid);
            await expect(chats.row(target!.customer.name ?? walletUser.recipientPhone).first()).toBeVisible();
        }
    });
});
