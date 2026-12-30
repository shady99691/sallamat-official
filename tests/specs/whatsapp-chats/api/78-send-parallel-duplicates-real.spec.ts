import { test, expect, getConversation, getMessages, newId, realSendAllowed, REAL_SEND_SKIP, CHATS } from '../../../fixtures/whatsappChatsApi.fixture';

// ============================================================
//  محادثات واتساب – نفس الطلب 3 مرات في نفس اللحظة (double click) ➜ رسالة واحدة بس (race condition)
//  📤 ممكن يبعت رسالة حقيقية لرقم التستات ➜ Skipped من غير ALLOW_SPEND=1
// ============================================================
test.describe('API – WhatsApp Chats @api', () => {

    test('parallel identical requests create one message', { tag: '@spend' }, async ({ api, conversation }) => {
        test.skip(!realSendAllowed(), REAL_SEND_SKIP);
        test.skip(!(await getConversation(api, conversation.uuid)).window.is_open, 'The 24-hour window is closed');
        const data = { client_message_id: newId(), body: `QA parallel ${Date.now()}` };
        const all = await Promise.all([1, 2, 3].map((n) => api.post(`${CHATS}/${conversation.uuid}/messages/text`, data, { label: `POST text #${n}` })));
        expect(all.filter((r) => r.status() >= 500), 'A parallel request crashed the server').toEqual([]);
        expect((await getMessages(api, conversation.uuid)).messages.filter((m) => m.body === data.body)).toHaveLength(1);
    });
});
