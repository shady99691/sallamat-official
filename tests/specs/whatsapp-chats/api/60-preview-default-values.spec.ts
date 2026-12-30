import { test, expect, json, listChatTemplates, walletUser, CHATS } from '../../../fixtures/whatsappChatsApi.fixture';

// ============================================================
//  محادثات واتساب – معاينة من غير قيم / بقيمة فاضية / بمتغير مش موجود ➜ بيانات العميل الافتراضية (valid)
// ============================================================
test.describe('API – WhatsApp Chats @api', () => {

    test('blank or unknown values fall back to the customer data', async ({ api, conversation }) => {
        const template = (await listChatTemplates(api, conversation.uuid, { 'filter[search]': walletUser.templateName })).find((t) => t.name === walletUser.templateName);
        test.skip(!template?.variables.length, 'The test template has no variables');
        const body = async (data: unknown, label: string) => {
            const res = await api.post(`${CHATS}/${conversation.uuid}/templates/${template!.id}/preview`, data, { label: `POST preview (${label})` });
            expect(res.status()).toBe(200);
            return (await json(res)).data.preview.body as string;
        };
        const normal = await body({ values: {} }, 'no values');
        expect(await body({}, 'values missing')).toBe(normal);
        expect(await body({ values: null }, 'null')).toBe(normal);
        expect(await body({ values: { [template!.variables[0].key]: '' } }, 'empty value')).toBe(normal);
        expect(await body({ values: { no_such_variable: 'QA' } }, 'unknown variable')).toBe(normal);
    });
});
