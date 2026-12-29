import { test, expect, json, listChatTemplates, getConversation, getMessages, newId, realSendAllowed, REAL_SEND_SKIP, walletUser, CHATS } from '../../../fixtures/whatsappChatsApi.fixture';

// ============================================================
//  محادثات واتساب – إرسال قالب حقيقي، والقالب مش بيمدد نافذة الـ 24 ساعة (UC-2 Business Rules)
//  📤 بيبعت رسالة واتساب حقيقية واحدة ➜ Skipped من غير ALLOW_SPEND=1
// ============================================================
test.describe('API – WhatsApp Chats @api', () => {

    test('a template is sent and does not extend the 24-hour window', { tag: '@spend' }, async ({ api, conversation }) => {
        test.skip(!realSendAllowed(), REAL_SEND_SKIP);
        test.setTimeout(90_000);
        const before = await getConversation(api, conversation.uuid);
        const template = (await listChatTemplates(api, conversation.uuid, { 'filter[search]': walletUser.templateName })).find((t) => t.name === walletUser.templateName);
        expect(template, `Template ${walletUser.templateName} not found`).toBeTruthy();

        const res = await api.post(`${CHATS}/${conversation.uuid}/messages/template`, { client_message_id: newId(), template_id: template!.id, values: {} }, { label: 'POST template' });
        expect(res.ok()).toBe(true);
        const { uuid } = (await json(res)).data.message;
        await expect.poll(async () => (await getMessages(api, conversation.uuid)).messages.find((m) => m.uuid === uuid)?.status,
            { timeout: 60_000, intervals: [3_000] }).toMatch(/^(sent|delivered|read)$/);
        expect((await getConversation(api, conversation.uuid)).window.expires_at).toBe(before.window.expires_at);
    });
});
