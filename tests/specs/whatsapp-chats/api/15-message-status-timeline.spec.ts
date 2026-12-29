import { test, expect, getMessages } from '../../../fixtures/whatsappChatsApi.fixture';

// ============================================================
//  محادثات واتساب – أوقات حالات الرسالة منطقية (UC-1 خطوة 10)
//  الإرسال <= التسليم <= القراءة، والحالة ليها وقتها، والقراءة مش بتتفترض من غير حدث من Meta
// ============================================================
test.describe('API – WhatsApp Chats @api', () => {

    test('status and timeline of outbound messages agree', async ({ api, conversation }) => {
        const sent = (await getMessages(api, conversation.uuid)).messages.filter((m) => m.direction === 'outbound' && m.status !== 'pending');
        test.skip(!sent.length, 'No outbound messages in the test conversation');
        for (const m of sent) {
            const t = m.timeline!;
            expect(t[`${m.status as 'sent' | 'delivered' | 'read' | 'failed'}_at`], `Message ${m.uuid} is "${m.status}" without its time`).toBeTruthy();
            if (t.read_at) expect(m.status).toBe('read');
            const order = [t.sent_at, t.delivered_at, t.read_at].filter(Boolean).map((x) => Date.parse(x!));
            expect(order, `Message ${m.uuid} timeline is out of order`).toEqual([...order].sort((a, b) => a - b));
        }
    });
});
