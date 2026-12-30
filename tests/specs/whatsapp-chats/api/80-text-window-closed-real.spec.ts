import { test, expect, getConversation, getMessages, newId, realSendAllowed, REAL_SEND_SKIP, CHATS } from '../../../fixtures/whatsappChatsApi.fixture';

// ============================================================
//  محادثات واتساب – رسالة حرة بعد انتهاء الـ 24 ساعة ➜ السيرفر لازم يرفضها (UC-2 Alternative 1)
//  محتاج نافذة محادثة رقم التستات تكون مقفولة
//  📤 ممكن يبعت رسالة حقيقية لرقم التستات ➜ Skipped من غير ALLOW_SPEND=1 (لو السيرفر قبلها بالغلط)
// ============================================================
test.describe('API – WhatsApp Chats @api', () => {

    test('free text is rejected after the 24-hour window', { tag: '@spend' }, async ({ api, conversation }) => {
        test.skip(!realSendAllowed(), REAL_SEND_SKIP);
        test.skip((await getConversation(api, conversation.uuid)).window.is_open, 'The 24-hour window is still open');
        const body = `QA closed window ${Date.now()}`;
        const res = await api.post(`${CHATS}/${conversation.uuid}/messages/text`, { client_message_id: newId(), body }, { label: 'POST text (window closed)' });
        expect(res.status()).toBeGreaterThanOrEqual(400);
        expect(res.status()).toBeLessThan(500);
        expect((await getMessages(api, conversation.uuid)).messages.map((m) => m.body)).not.toContain(body);
    });
});
