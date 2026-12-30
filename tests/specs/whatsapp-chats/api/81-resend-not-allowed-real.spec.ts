import { test, expect, getMessages, newId, realSendAllowed, REAL_SEND_SKIP, MESSAGES } from '../../../fixtures/whatsappChatsApi.fixture';

// ============================================================
//  محادثات واتساب – إعادة إرسال رسالة وصلت فعلًا، أو رسالة واردة ➜ لازم تترفض (invalid)
//  📤 ممكن يبعت رسالة حقيقية لرقم التستات ➜ Skipped من غير ALLOW_SPEND=1 (لو السيرفر قبلها بالغلط)
// ============================================================
test.describe('API – WhatsApp Chats @api', () => {

    for (const [name, direction] of [['a delivered message', 'outbound'], ['an inbound message', 'inbound']] as const) {
        test(`resend rejects ${name}`, { tag: '@spend' }, async ({ api, conversation }) => {
            test.skip(!realSendAllowed(), REAL_SEND_SKIP);
            const m = (await getMessages(api, conversation.uuid, { limit: 100 })).messages.find((x) => x.direction === direction && x.status !== 'failed' && !x.can_resend);
            test.skip(!m, `No ${direction} message to test with`);
            const res = await api.post(`${MESSAGES}/${m!.uuid}/resend`, { client_message_id: newId() }, { label: `POST resend (${name})` });
            expect(res.status()).toBeGreaterThanOrEqual(400);
            expect(res.status()).toBeLessThan(500);
        });
    }
});
