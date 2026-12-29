import { test, expect, json, getMessages, getConversation, newId, realSendAllowed, REAL_SEND_SKIP, CHATS } from '../../../fixtures/whatsappChatsApi.fixture';

// ============================================================
//  محادثات واتساب – إرسال نص حقيقي لرقم التستات (UC-2 خطوة 9 ➜ 11)
//  📤 بيبعت رسالة واتساب حقيقية واحدة ➜ Skipped من غير ALLOW_SPEND=1
//  نفس client_message_id مرتين ➜ رسالة واحدة بس (منع التكرار)
// ============================================================
test.describe('API – WhatsApp Chats @api', () => {

    test('a text message is sent once even if the request is repeated', { tag: '@spend' }, async ({ api, conversation }) => {
        test.skip(!realSendAllowed(), REAL_SEND_SKIP);
        test.skip(!(await getConversation(api, conversation.uuid)).window.is_open, 'The 24-hour window is closed – send a message from the test phone first');
        test.setTimeout(90_000);
        const data = { client_message_id: newId(), body: `QA automated message ${Date.now()}` };
        const url = `${CHATS}/${conversation.uuid}/messages/text`;

        const first = await api.post(url, data, { label: 'POST text' });
        expect(first.ok()).toBe(true);
        await api.post(url, data, { label: 'POST text (same request again)' });

        const saved = (await getMessages(api, conversation.uuid)).messages.filter((m) => m.body === data.body);
        expect(saved, 'The message was duplicated').toHaveLength(1);
        expect(saved[0].uuid).toBe((await json(first)).data.message.uuid);
        await expect.poll(async () => (await getMessages(api, conversation.uuid)).messages.find((m) => m.uuid === saved[0].uuid)?.status,
            { timeout: 60_000, intervals: [3_000] }).toMatch(/^(sent|delivered|read)$/);
    });
});
