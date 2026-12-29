import { test, expect, walletUser } from '../../../fixtures/whatsappChats.fixture';

// ============================================================
//  محادثات واتساب – إرسال نص حقيقي من الصفحة لرقم التستات (UC-2 كاملة)
//  📤 بيبعت رسالة واتساب حقيقية واحدة ➜ Skipped من غير ALLOW_SPEND=1
// ============================================================
test.describe('WhatsApp Chats – Send', () => {

    test.use({ allowRealSend: true });

    test('a real text message is sent from the page', { tag: '@spend' }, async ({ chats }) => {
        test.skip(process.env.ALLOW_SPEND !== '1', 'Sends a real WhatsApp message to the test number – run with ALLOW_SPEND=1');
        const c = (await chats.open()).find((x) => x.customer.phone === walletUser.recipientPhone);
        test.skip(!c?.window.is_open, 'The 24-hour window is closed – send a message from the test phone first');
        await chats.openConversation(c!.customer.name ?? c!.customer.phone!);
        const text = `QA automated UI message ${Date.now()}`;
        await chats.sendText(text);
        await expect(chats.bubble(text)).toContainText(/تم الإرسال|تم التسليم|تمت القراءة/, { timeout: 40_000 });
        await expect(chats.bubble(text)).toHaveCount(1);
    });
});
