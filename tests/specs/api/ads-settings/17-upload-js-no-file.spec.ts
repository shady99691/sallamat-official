import { test, expect, json } from '../../../fixtures/api.fixture';

// ============================================================
//  API – إعدادات الإعلانات: POST /upload-file-js (من غير ملف)
//  الـ endpoint ده بيستبدل ملف JS على السيرفر نفسه (salamatPlugin / whatsappWidget)
//  من 2026-12-28 بيرجّع 404 على الـ demo (لسه موجود في الـ docs) ➜ التيست Skipped طول ما هو مش موجود، وبيرجع يشتغل لوحده لو رجع
//  ⚠️ عشان كده بنختبر الـ validation بس – مفيش ملف حقيقي بيترفع أبدًا
// ============================================================
test.describe('API – Ads settings @api', () => {

    test('upload JS template without a file is rejected with 422', async ({ api }) => {
        const res = await api.post('/upload-file-js', undefined, { label: 'POST upload-file-js (no file)', multipart: { file_name: 'salamatplugin' } });
        test.skip(res.status() === 404, 'POST /upload-file-js is not available on this environment (404)');
        expect(res.status()).toBe(422);

        const anon = await api.withoutToken().post('/upload-file-js', undefined, { label: 'POST upload-file-js (no token)', multipart: { file_name: 'salamatplugin' } });
        expect(anon.status(), 'upload-file-js works without a token').toBe(401);
    });
});
