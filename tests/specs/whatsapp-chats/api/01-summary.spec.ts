import { test, expect, json } from '../../../fixtures/whatsappChatsApi.fixture';

// ============================================================
//  محادثات واتساب – GET /conversations/summary (UC-1 خطوة 2 و 5)
//  حالة الاتصال + الرقم + آخر تحديث + عدادات غير المقروءة
// ============================================================
test.describe('API – WhatsApp Chats @api', () => {

    test('summary returns the connection status and unread counters', async ({ api }) => {
        const res = await api.get('/whatsapp/official/conversations/summary', { label: 'GET summary' });
        expect(res.status()).toBe(200);
        const { connection, counters } = (await json(res)).data;
        expect(connection.is_connected).toBe(connection.status === 'connected');
        expect(connection.phone, 'Connected account has no phone').toBeTruthy();
        expect(Date.parse(connection.last_updated_at)).toBeLessThanOrEqual(Date.now() + 60_000);
        expect(counters.unread_conversations).toBeGreaterThanOrEqual(0);
        expect(counters.unread_messages).toBeGreaterThanOrEqual(0);
    });
});
