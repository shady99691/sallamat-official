import { test, expect, getMessages } from '../../../fixtures/whatsappChatsApi.fixture';

// ============================================================
//  محادثات واتساب – تحميل الرسائل الأقدم: before = next_before (UC-1: "تحميل الرسائل الأقدم عند الحاجة")
//  الصفحتين ورا بعض = نفس الرسائل من غير تكرار ولا فقد
// ============================================================
test.describe('API – WhatsApp Chats @api', () => {

    test('older messages continue exactly where the first page ended', async ({ api, conversation }) => {
        const all = (await getMessages(api, conversation.uuid, { limit: 6 }, 'GET 6 messages')).messages;
        test.skip(all.length < 6, 'Needs at least 6 messages in the test conversation');
        const first = await getMessages(api, conversation.uuid, { limit: 3 }, 'GET first page');
        expect(first.has_more).toBe(true);
        const second = await getMessages(api, conversation.uuid, { limit: 3, before: first.next_before! }, 'GET older page');
        expect([...first.messages, ...second.messages].map((m) => m.uuid)).toEqual(all.map((m) => m.uuid));
    });
});
