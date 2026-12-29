import { test, expect, getMessages } from '../../../fixtures/whatsappChatsApi.fixture';

// ============================================================
//  محادثات واتساب – الرسالة الفاشلة معاها كود الخطأ من Meta ووقت الفشل (UC-1 / UC-2 Alternative 6)
// ============================================================
test.describe('API – WhatsApp Chats @api', () => {

    test('failed messages include the Meta error code and failure time', async ({ api, conversation }) => {
        const failed = (await getMessages(api, conversation.uuid)).messages.filter((m) => m.status === 'failed');
        test.skip(!failed.length, 'No failed message among the latest messages');
        for (const m of failed) {
            expect(m.error?.code).toBeGreaterThan(0);
            expect(m.timeline?.failed_at).toBeTruthy();
            expect(m.timeline?.read_at).toBeNull();
        }
    });
});
