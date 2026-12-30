import { test, expect, json, newId, CHATS } from '../../../fixtures/whatsappChatsApi.fixture';

// ============================================================
//  محادثات واتساب – نص الرسالة نوعه غلط أو ناقص، أو JSON مكسور ➜ 422 ومفيش إرسال (invalid)
// ============================================================
test.describe('API – WhatsApp Chats @api', () => {

    const cases: Array<[string, Record<string, unknown>]> = [
        ['missing body', {}], ['null', { body: null }], ['an array', { body: ['x'] }], ['an object', { body: { a: 1 } }], ['tabs and non-breaking spaces', { body: '\t \u00a0' }],
    ];
    for (const [name, data] of cases) {
        test(`text body rejects ${name} (422)`, async ({ api, conversation }) => {
            const res = await api.post(`${CHATS}/${conversation.uuid}/messages/text`, { client_message_id: newId(), ...data }, { label: `POST text (${name})` });
            expect(res.status()).toBe(422);
            expect((await json(res)).msg).toBe('يرجى كتابة نص الرسالة.');
        });
    }

    test('broken JSON is rejected (422)', async ({ api, conversation }) => {
        const res = await api.post(`${CHATS}/${conversation.uuid}/messages/text`, Buffer.from('{"body":'), { label: 'POST text (broken JSON)', headers: { 'Content-Type': 'application/json' } });
        expect(res.status()).toBe(422);
    });
});
