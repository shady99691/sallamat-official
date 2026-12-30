import { test, expect, json, getConversation, newId, realSendAllowed, REAL_SEND_SKIP, CHATS } from '../../../fixtures/whatsappChatsApi.fixture';

// ============================================================
//  محادثات واتساب – نصوص صحيحة بتتحفظ زي ما اتكتبت: 4096 حرف (الحد الأقصى)، و Emoji وسطور و HTML (valid)
//  📤 ممكن يبعت رسالة حقيقية لرقم التستات ➜ Skipped من غير ALLOW_SPEND=1
// ============================================================
test.describe('API – WhatsApp Chats @api', () => {

    for (const [name, body] of [['4096 characters', 'a'.repeat(4096)], ['emoji, lines and HTML', 'مرحبا 😀\nسطر تاني\n<b>QA</b> & "test"']] as const) {
        test(`text with ${name} is saved unchanged`, { tag: '@spend' }, async ({ api, conversation }) => {
            test.skip(!realSendAllowed(), REAL_SEND_SKIP);
            test.skip(!(await getConversation(api, conversation.uuid)).window.is_open, 'The 24-hour window is closed');
            const res = await api.post(`${CHATS}/${conversation.uuid}/messages/text`, { client_message_id: newId(), body }, { label: `POST text (${name})` });
            expect(res.ok()).toBe(true);
            expect((await json(res)).data.message.body).toBe(body);
        });
    }
});
