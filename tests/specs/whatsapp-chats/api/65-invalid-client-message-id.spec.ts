import { test, expect, json, CHATS } from '../../../fixtures/whatsappChatsApi.fixture';

// ============================================================
//  محادثات واتساب – client_message_id غلط ➜ 422 في كل أنواع الإرسال (invalid)
//  ده الـ ID اللي بيمنع تكرار الرسالة، فلازم UUID سليم
// ============================================================
test.describe('API – WhatsApp Chats @api', () => {

    const msg = 'معرّف الطلب غير صحيح.';
    for (const [name, id] of [['text', 'abc'], ['empty', ''], ['a number', 123], ['null', null]] as const) {
        test(`text message rejects client_message_id = ${name} (422)`, async ({ api, conversation }) => {
            const res = await api.post(`${CHATS}/${conversation.uuid}/messages/text`, { client_message_id: id, body: 'qa' }, { label: `POST text (id ${name})` });
            expect(res.status()).toBe(422);
            expect((await json(res)).msg).toBe(msg);
        });
    }

    test('template message rejects an invalid client_message_id (422)', async ({ api, conversation }) => {
        const res = await api.post(`${CHATS}/${conversation.uuid}/messages/template`, { client_message_id: 'abc', template_id: 99999999 }, { label: 'POST template (invalid id)' });
        expect(res.status()).toBe(422);
        expect((await json(res)).msg).toBe(msg);
    });

    test('attachment rejects an invalid client_message_id (422)', async ({ api, conversation }) => {
        const file = { name: 'qa.exe', mimeType: 'application/x-msdownload', buffer: Buffer.from('MZ') };
        const res = await api.post(`${CHATS}/${conversation.uuid}/messages/media`, undefined, { label: 'POST media (invalid id)', multipart: { client_message_id: 'abc', file } });
        expect(res.status()).toBe(422);
        expect((await json(res)).msg).toBe(msg);
    });
});
