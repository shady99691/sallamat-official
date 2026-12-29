import { test, expect, getMessages, MESSAGES } from '../../../fixtures/whatsappChatsApi.fixture';

// ============================================================
//  محادثات واتساب – تحميل مرفق: الملف بيرجع بنفس الحجم، ومن غير توكن ➜ 401
// ============================================================
test.describe('API – WhatsApp Chats @api', () => {

    test('attachment downloads with a token only', async ({ api, conversation }) => {
        const m = (await getMessages(api, conversation.uuid)).messages.find((x) => x.media?.status === 'stored' && (x.media.size ?? 0) < 1_000_000);
        test.skip(!m, 'No stored attachment among the latest messages');
        const path = `${MESSAGES}/${m!.uuid}/media`;
        const res = await api.get(path, { label: 'GET media' });
        expect(res.status()).toBe(200);
            expect((await res.body()).length).toBe(m!.media!.size);
        expect((await api.withoutToken().get(path, { label: 'GET media (no token)' })).status()).toBe(401);
    });
});
