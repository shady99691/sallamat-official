import { test, expect, json, newId, CHATS } from '../../../fixtures/whatsappChatsApi.fixture';

// ============================================================
//  محادثات واتساب – رسالة نصية غلط ➜ 422 ومفيش إرسال (UC-2 خطوة 7)
//  فاضية / مسافات بس / أطول من 4096 / من غير client_message_id
// ============================================================
test.describe('API – WhatsApp Chats @api', () => {

    const cases: Array<[string, () => Record<string, unknown>, RegExp]> = [
        ['empty text', () => ({ client_message_id: newId(), body: '' }), /يرجى كتابة نص الرسالة/],
        ['spaces only', () => ({ client_message_id: newId(), body: '     ' }), /يرجى كتابة نص الرسالة/],
        ['line breaks only', () => ({ client_message_id: newId(), body: '\n\n' }), /يرجى كتابة نص الرسالة/],
        ['text above 4096 characters', () => ({ client_message_id: newId(), body: 'a'.repeat(4097) }), /4096/],
        ['missing client_message_id', () => ({ body: '' }), /معرّف الطلب غير صحيح/],
    ];
    for (const [name, data, msg] of cases) {
        test(`text message rejects ${name} (422)`, async ({ api, conversation }) => {
            const res = await api.post(`${CHATS}/${conversation.uuid}/messages/text`, data(), { label: `POST text (${name})` });
            expect(res.status()).toBe(422);
            expect((await json(res)).msg).toMatch(msg);
        });
    }
});
