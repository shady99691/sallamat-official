import { test, expect, listChatTemplates } from '../../../fixtures/whatsappChatsApi.fixture';

// ============================================================
//  محادثات واتساب – صفحات القوالب من غير تكرار، وصفحة بعد الآخر ➜ فاضية (valid)
// ============================================================
test.describe('API – WhatsApp Chats @api', () => {

    test('template pages do not repeat and end with an empty page', async ({ api, conversation }) => {
        const ids = async (params: Record<string, number>) => (await listChatTemplates(api, conversation.uuid, params)).map((t) => t.id);
        const all = await ids({ paginate: 4 });
        test.skip(all.length < 4, 'Needs at least 4 approved templates');
        expect([...await ids({ paginate: 2, page: 1 }), ...await ids({ paginate: 2, page: 2 })]).toEqual(all);
        expect(await ids({ page: 999 })).toEqual([]);
    });
});
