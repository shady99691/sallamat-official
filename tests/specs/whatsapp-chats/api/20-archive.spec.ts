import { test, expect, json, listConversations, CHATS } from '../../../fixtures/whatsappChatsApi.fixture';

// ============================================================
//  محادثات واتساب – أرشفة وإلغاء الأرشفة (UC-1 خطوة 14 و 17)
// ============================================================
test.describe('API – WhatsApp Chats @api', () => {

    test('archive moves the conversation to the archived list and back', async ({ api, conversation }) => {
        const ids = async (archived: 0 | 1) => (await listConversations(api, { 'filter[archived]': archived, paginate: 50 })).map((c) => c.uuid);
        const url = `${CHATS}/${conversation.uuid}`;

        const archived = await api.post(`${url}/archive`, undefined, { label: 'POST archive' });
        expect(archived.status()).toBe(200);
        expect((await json(archived)).msg).toBe('تمت أرشفة المحادثة.');
        expect(await ids(1)).toContain(conversation.uuid);
        expect(await ids(0)).not.toContain(conversation.uuid);

        const back = await api.post(`${url}/unarchive`, undefined, { label: 'POST unarchive' });
        expect(back.status()).toBe(200);
        expect((await json(back)).msg).toBe('تم إلغاء أرشفة المحادثة.');
        expect(await ids(0)).toContain(conversation.uuid);
        expect(await ids(1)).not.toContain(conversation.uuid);
    });
});
