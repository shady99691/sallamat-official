import { test, expect, json, listChatTemplates, walletUser, CHATS } from '../../../fixtures/whatsappChatsApi.fixture';

// ============================================================
//  محادثات واتساب – معاينة القالب ببيانات العميل الفعلية (UC-2 خطوة 16)
//  مفيش {{متغير}} فاضل، واسم العميل ظاهر، والقيمة اللي التاجر بيكتبها بتتطبق
// ============================================================
test.describe('API – WhatsApp Chats @api', () => {

    test('preview fills the template variables with the customer data', async ({ api, conversation }) => {
        const template = (await listChatTemplates(api, conversation.uuid, { 'filter[search]': walletUser.templateName })).find((t) => t.name === walletUser.templateName);
        test.skip(!template?.variables.length, `Template ${walletUser.templateName} has no variables`);
        const url = `${CHATS}/${conversation.uuid}/templates/${template!.id}/preview`;

        const { preview } = (await json(await api.post(url, { values: {} }, { label: 'POST preview' }))).data;
        expect(preview.values.map((v: { key: string }) => v.key).sort()).toEqual(template!.variables.map((v) => v.key).sort());
        if (preview.missing.length === 0) {
            expect(preview.body).not.toMatch(/\{\{.*?\}\}/);
            expect(preview.can_send).toBe(true);
        }
        if (conversation.customer.name) expect(preview.body).toContain(conversation.customer.name);

        const key = template!.variables.at(-1)!.key;
        const custom = (await json(await api.post(url, { values: { [key]: 'QA-12345' } }, { label: 'POST preview (custom value)' }))).data.preview;
        expect(custom.body).toContain('QA-12345');
    });
});
