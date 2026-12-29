import { test, expect, walletUser } from '../../../fixtures/whatsappChats.fixture';

// ============================================================
//  محادثات واتساب – فتح محادثة: الاسم والرقم وحالة النافذة والوقت المتبقي (UC-1 خطوة 8)
// ============================================================
test.describe('WhatsApp Chats – Conversation', () => {

    test('opening a conversation shows the customer and the window status', { tag: '@smoke' }, async ({ chats }) => {
        const c = (await chats.open()).find((x) => x.customer.phone === walletUser.recipientPhone);
        test.skip(!c, `No active conversation with ${walletUser.recipientPhone}`);
        await chats.openConversation(c!.customer.name ?? c!.customer.phone!);
        const header = chats.chat.locator('header');
        if (c!.customer.name) await expect(header).toContainText(c!.customer.name);
        await expect(header).toContainText(c!.customer.phone!);
        await expect(header).toContainText(`${c!.window.is_open ? 'داخل' : 'خارج'} نافذة الـ 24 ساعة`);
        if (c!.window.is_open) await expect(header).toContainText(/الوقت المتبقي\s*\d{2}:\d{2}:\d{2}/);
        else await expect(header).not.toContainText('الوقت المتبقي');
    });
});
