import { test, expect, json, CHATS } from '../../../fixtures/whatsappChatsApi.fixture';

// ============================================================
//  محادثات واتساب – تحديد كغير مقروءة / مقروءة وتحديث العداد (UC-1 خطوة 9 و 14)
// ============================================================
test.describe('API – WhatsApp Chats @api', () => {

    test('marking unread then read updates the conversation and the counter', async ({ api, conversation }) => {
        const act = async (action: 'read' | 'unread') => {
            const res = await api.post(`${CHATS}/${conversation.uuid}/${action}`, undefined, { label: `POST ${action}` });
            expect(res.status()).toBe(200);
            const body = await json(res);
            expect(body.msg).toBe('تم تحديث حالة المحادثة.');
            expect(body.data.conversation.is_unread).toBe(action === 'unread');
            return body.data.counters.unread_conversations as number;
        };
        await api.post(`${CHATS}/${conversation.uuid}/unarchive`, undefined, { label: 'POST unarchive' });
        const base = await act('read');
        expect(await act('unread')).toBe(base + 1);
        expect(await act('read')).toBe(base);
    });
});
