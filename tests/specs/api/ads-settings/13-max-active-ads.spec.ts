import { test, expect, json, createAd, listAds } from '../../../fixtures/api.fixture';

// ============================================================
//  API – إعدادات الإعلانات: PUT /ads-settings/{id}/disable-or-enable (الحد الأقصى)
//  مينفعش أكتر من 4 إعلانات شغالة ➜ تشغيل الخامس = 400 ويفضل مقفول
//  (إعلانات التست بتتشغّل لحظات لحد ما نوصل 4 وبعدين بتتمسح)
// ============================================================
test.describe('API – Ads settings @api', () => {

    test('enabling a 5th active ad is rejected with 400', async ({ api }) => {
        const activeNow = (await listAds(api)).filter((a) => a.is_active).length;
        test.skip(activeNow > 4, `Account already has ${activeNow} active ads`);

        // نكمّل لحد 4 إعلانات شغالة بإعلانات تست
        for (let i = activeNow; i < 4; i++) await createAd(api, { is_active: 1 });
        expect((await listAds(api)).filter((a) => a.is_active).length).toBe(4);

        const fifth = await createAd(api);
        const res = await api.put(`/ads-settings/${fifth.id}/disable-or-enable`, undefined, { label: 'PUT enable 5th ad' });
        expect(res.status(), 'A 5th active ad was allowed').toBe(400);

        const show = (await json(await api.get(`/ads-settings/${fifth.id}`, { label: 'GET 5th ad' }))).data;
        expect(Boolean(show.is_active), '5th ad became active').toBe(false);
    });
});
