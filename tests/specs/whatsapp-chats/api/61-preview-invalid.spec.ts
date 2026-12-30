import { test, expect, json, listChatTemplates, walletUser, CHATS, MISSING_UUID } from '../../../fixtures/whatsappChatsApi.fixture';

// ============================================================
//  محادثات واتساب – معاينة قالب ببيانات غلط (invalid)
//  قيم نوعها غلط أو طويلة جدًا ➜ 422، و ID غلط أو محادثة مش موجودة ➜ 404
// ============================================================
test.describe('API – WhatsApp Chats @api', () => {

    for (const [name, value] of [['values as text', null], ['a value as an array', ['a']], ['a 5000-character value', 'a'.repeat(5000)]] as const) {
        test(`preview rejects ${name} (422)`, async ({ api, conversation }) => {
            const template = (await listChatTemplates(api, conversation.uuid, { 'filter[search]': walletUser.templateName })).find((t) => t.name === walletUser.templateName);
            test.skip(!template?.variables.length, 'The test template has no variables');
            const values = value === null ? 'x' : { [template!.variables[0].key]: value };
            const res = await api.post(`${CHATS}/${conversation.uuid}/templates/${template!.id}/preview`, { values }, { label: `POST preview (${name})` });
            expect(res.status()).toBe(422);
            expect((await json(res)).msg).toBe('قيم متغيرات القالب غير صحيحة.');
        });
    }

    test('preview with a malformed template id returns 404', async ({ api, conversation }) => {
        expect((await api.post(`${CHATS}/${conversation.uuid}/templates/abc/preview`, {})).status()).toBe(404);
    });

    test('preview in a missing conversation returns 404', async ({ api, conversation }) => {
        const template = (await listChatTemplates(api, conversation.uuid, { 'filter[search]': walletUser.templateName })).find((t) => t.name === walletUser.templateName);
        test.skip(!template, 'The test template was not found');
        const res = await api.post(`${CHATS}/${MISSING_UUID}/templates/${template!.id}/preview`, {});
        expect(res.status()).toBe(404);
        expect((await json(res)).data.reason).toBe('conversation_unavailable');
    });
});
