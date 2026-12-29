import { test, expect, walletUser } from '../../../fixtures/whatsappChats.fixture';
import { WhatsAppChatsPage } from '../../../pages/WhatsAppChatsPage';
import type { ApiMessage } from '../../../utils/chatsTypes';

// ============================================================
//  محادثات واتساب – سجل الرسائل = الـ API: الترتيب (الأقدم فوق) والمحتوى والوقت والحالة (UC-1 خطوة 8)
// ============================================================
test.describe('WhatsApp Chats – Conversation', () => {

    test('messages, times and statuses match the API in order', async ({ chats, page }) => {
        const c = (await chats.open()).find((x) => x.customer.phone === walletUser.recipientPhone);
        test.skip(!c, `No active conversation with ${walletUser.recipientPhone}`);
        const res = page.waitForResponse((r) => /\/messages\?/.test(r.url()) && r.ok());
        await chats.openConversation(c!.customer.name ?? c!.customer.phone!);
        const messages: ApiMessage[] = (await (await res).json()).data.messages.reverse();
        await expect(chats.bubbles).toHaveCount(messages.length);
        for (const [i, m] of messages.entries()) {
            const bubble = chats.bubbles.nth(i);
            await expect(bubble).toContainText(WhatsAppChatsPage.time(m.at));
            const text = WhatsAppChatsPage.visibleText(m);
            if (text) await expect(bubble).toContainText(text);
            if (m.status) await expect(bubble).toContainText(WhatsAppChatsPage.STATUS_LABELS[m.status]);
        }
    });
});
