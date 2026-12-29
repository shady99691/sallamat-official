import { test, expect, json, getMessages, newId, CHATS } from '../../../fixtures/whatsappChatsApi.fixture';

// ============================================================
//  محادثات واتساب – مرفق غلط ➜ مرفوض ومفيش رسالة بتتسجل (UC-2 Alternative 5)
//  من غير ملف / نوع مش مدعوم / صورة أكبر من 5 ميجا
// ============================================================
test.describe('API – WhatsApp Chats @api', () => {

    const cases: Array<[string, { name: string; mimeType: string; buffer: Buffer } | null]> = [
        ['no file', null],
        ['an unsupported type (.exe)', { name: 'qa-test.exe', mimeType: 'application/x-msdownload', buffer: Buffer.from('MZ qa test') }],
        ['an image above 5 MB', { name: 'qa-big.png', mimeType: 'image/png', buffer: Buffer.concat([Buffer.from('89504e470d0a1a0a', 'hex'), Buffer.alloc(5.5 * 1024 * 1024)]) }],
    ];
    for (const [name, file] of cases) {
        test(`attachment rejects ${name}`, async ({ api, conversation }) => {
            const last = (await getMessages(api, conversation.uuid, { limit: 1 })).messages[0]?.uuid;
            const res = await api.post(`${CHATS}/${conversation.uuid}/messages/media`, undefined, {
                label: `POST media (${name})`, multipart: { client_message_id: newId(), ...(file ? { file } : {}) },
            });
            expect([413, 422]).toContain(res.status());
            if (res.status() === 422) expect((await json(res)).msg).toBeTruthy();
            expect((await getMessages(api, conversation.uuid, { limit: 1 })).messages[0]?.uuid, 'A message was created for a rejected file').toBe(last);
        });
    }
});
