import { test, expect, json, getMessages, listConversations, CHATS, MISSING_UUID } from '../../../fixtures/whatsappChatsApi.fixture';

// ============================================================
//  محادثات واتساب – before غلط ➜ 422 (invalid)
//  وكمان رسالة من محادثة تانية ماينفعش تتستخدم هنا (عزل البيانات بين المحادثات)
// ============================================================
test.describe('API – WhatsApp Chats @api', () => {

    for (const [name, before] of [['not a UUID', 'abc'], ['a missing message', MISSING_UUID]] as const) {
        test(`before = ${name} is rejected (422)`, async ({ api, conversation }) => {
            const res = await api.get(`${CHATS}/${conversation.uuid}/messages`, { params: { before }, label: `GET messages before=${name}` });
            expect(res.status()).toBe(422);
            expect((await json(res)).msg).toContain('تعذر تحميل الرسائل الأقدم');
        });
    }

    test('before = a message from another conversation is rejected (422)', async ({ api, conversation }) => {
        const other = [...await listConversations(api), ...await listConversations(api, { 'filter[archived]': 1 })].find((c) => c.uuid !== conversation.uuid);
        test.skip(!other, 'Needs a second conversation on the account');
        const before = (await getMessages(api, other!.uuid, { limit: 1 }, 'GET other conversation messages')).messages[0].uuid;
        expect((await api.get(`${CHATS}/${conversation.uuid}/messages`, { params: { before }, label: 'GET messages (foreign before)' })).status()).toBe(422);
    });
});
