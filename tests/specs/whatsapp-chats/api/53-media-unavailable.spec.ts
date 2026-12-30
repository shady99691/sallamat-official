import { test, expect, json, getMessages, MESSAGES, MISSING_UUID } from '../../../fixtures/whatsappChatsApi.fixture';

// ============================================================
//  محادثات واتساب – تحميل مرفق مش موجود ➜ 404 مش 500 (invalid)
// ============================================================
test.describe('API – WhatsApp Chats @api', () => {

    test('a message without an attachment returns 404', async ({ api, conversation }) => {
        const m = (await getMessages(api, conversation.uuid, { limit: 100 })).messages.find((x) => !x.media);
        test.skip(!m, 'Every message has an attachment');
        const res = await api.get(`${MESSAGES}/${m!.uuid}/media`, { label: 'GET media (text message)' });
        expect(res.status()).toBe(404);
        expect((await json(res)).msg).toContain('تعذر تحميل المرفق');
    });

    for (const [name, id] of [['missing message', MISSING_UUID], ['malformed id', 'abc']] as const) {
        test(`media of a ${name} returns 404`, async ({ api }) => {
            expect((await api.get(`${MESSAGES}/${id}/media`, { label: `GET media (${name})` })).status()).toBe(404);
        });
    }
});
