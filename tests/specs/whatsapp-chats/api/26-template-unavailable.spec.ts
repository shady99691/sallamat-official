import { test, expect, json, newId, CHATS } from '../../../fixtures/whatsappChatsApi.fixture';

// ============================================================
//  محادثات واتساب – قالب مش متاح: المعاينة 404 والإرسال 409 (UC-2 Alternative 4)
//  مفيش رسالة بتتبعت لأن القالب مش موجود
// ============================================================
test.describe('API – WhatsApp Chats @api', () => {

    test('an unavailable template cannot be previewed or sent', async ({ api, conversation }) => {
        const url = `${CHATS}/${conversation.uuid}`;
        const preview = await api.post(`${url}/templates/99999999/preview`, { values: {} }, { label: 'POST preview (missing template)' });
        expect(preview.status()).toBe(404);
        const send = await api.post(`${url}/messages/template`, { client_message_id: newId(), template_id: 99999999, values: {} }, { label: 'POST send (missing template)' });
        expect(send.status()).toBe(409);
        for (const res of [preview, send]) {
            const body = await json(res);
            expect(body.data.reason).toBe('template_unavailable');
            expect(body.msg).toContain('القالب المختار غير متاح');
        }
    });
});
