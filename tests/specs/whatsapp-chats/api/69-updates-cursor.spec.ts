import { test, expect, json } from '../../../fixtures/whatsappChatsApi.fixture';

// ============================================================
//  محادثات واتساب – GET /updates: أول طلب، و cursor قديم جدًا (valid)
//  القديم جدًا ➜ reset = true يعني الصفحة لازم تحمّل القائمة من الأول
// ============================================================
test.describe('API – WhatsApp Chats @api', () => {

    const get = async (api: import('../../../utils/apiClient').SallamatApi, params: Record<string, number>) => {
        const res = await api.get('/whatsapp/official/updates', { params, label: 'GET updates' });
        expect(res.status()).toBe(200);
        return (await json(res)).data;
    };

    test('the first request returns a cursor and no changes', async ({ api }) => {
        const data = await get(api, {});
        expect(data).toMatchObject({ conversations: [], messages: [], reset: false });
        expect(data.next_cursor).toBeGreaterThan(0);
    });

    test('a very old cursor asks the page to reload', async ({ api }) => {
        expect((await get(api, { since: 1 })).reset).toBe(true);
    });
});
