import { test, expect, json, CHATS } from '../../../fixtures/whatsappChatsApi.fixture';

// ============================================================
//  محادثات واتساب – نفس العملية مرتين ورا بعض ➜ نفس النتيجة ومفيش error ولا عداد بيزيد مرتين (idempotency)
// ============================================================
test.describe('API – WhatsApp Chats @api', () => {

    for (const action of ['read', 'unread', 'archive', 'unarchive']) {
        test(`${action} twice gives the same result`, async ({ api, conversation }) => {
            const act = async (label: string) => {
                const res = await api.post(`${CHATS}/${conversation.uuid}/${action}`, undefined, { label });
                expect(res.status()).toBe(200);
                const { conversation: c, counters } = (await json(res)).data;
                return { unread: c.is_unread, archived: c.is_archived, counters };
            };
            expect(await act(`POST ${action} (again)`)).toEqual(await act(`POST ${action}`));
        });
    }
});
