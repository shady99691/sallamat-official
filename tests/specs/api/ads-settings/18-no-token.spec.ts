import { test, expect, json } from '../../../fixtures/api.fixture';

// ============================================================
//  API – إعدادات الإعلانات: من غير token
//  endpoints الإعلانات لازم ترجّع 401 من غير Authorization
// ============================================================
test.describe('API – Ads settings @api', () => {

    test('ads endpoints require a token (401)', async ({ api }) => {
        const anon = api.withoutToken();
        expect((await anon.get('/ads-settings', { label: 'GET ads (no token)' })).status()).toBe(401);
        expect((await anon.post('/ads-settings', undefined, { label: 'POST ad (no token)', multipart: { main_title: 'should not be created' } })).status()).toBe(401);
    });
});
