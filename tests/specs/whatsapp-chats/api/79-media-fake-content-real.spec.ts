import { test, expect, newId, realSendAllowed, REAL_SEND_SKIP, CHATS } from '../../../fixtures/whatsappChatsApi.fixture';

// ============================================================
//  محادثات واتساب – ملف فاضي، أو ملف نص متسمّي .png ➜ لازم يترفض (invalid)
//  📤 ممكن يبعت رسالة حقيقية لرقم التستات ➜ Skipped من غير ALLOW_SPEND=1 (لو السيرفر قبله بالغلط)
// ============================================================
test.describe('API – WhatsApp Chats @api', () => {

    for (const [name, buffer] of [['an empty file', Buffer.alloc(0)], ['a text file renamed to .png', Buffer.from('this is not an image')]] as const) {
        test(`attachment rejects ${name} (422)`, { tag: '@spend' }, async ({ api, conversation }) => {
            test.skip(!realSendAllowed(), REAL_SEND_SKIP);
            const res = await api.post(`${CHATS}/${conversation.uuid}/messages/media`, undefined, {
                label: `POST media (${name})`, multipart: { client_message_id: newId(), file: { name: 'qa.png', mimeType: 'image/png', buffer } },
            });
            expect(res.status()).toBe(422);
        });
    }
});
