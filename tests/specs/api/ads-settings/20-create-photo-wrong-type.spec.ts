import { test, expect, adFields, listAds } from '../../../fixtures/api.fixture';
import { pdfFile, textFile } from '../../../utils/testFiles';

// ============================================================
//  API – إعدادات الإعلانات: POST /ads-settings (الصورة ملف مش صورة)
//  photo لازم jpeg / jpg / png / gif / webp ➜ ملف txt أو PDF = 422 ومفيش إعلان بيتعمل
//  (الـ UI بيقبل الملفات دي – شوف ads/create-validation/02-image-wrong-type)
// ============================================================
test.describe('API – Ads settings @api', () => {

    for (const [type, file] of [['txt', textFile()], ['pdf', pdfFile()]] as const) {
        test(`create ad with a ${type} file as the photo is rejected with 422`, async ({ api }) => {
            const fields = adFields({ photo: file });
            const res = await api.post('/ads-settings', undefined, { label: `POST create ad (${type} photo)`, multipart: fields });
            if (res.ok()) (await listAds(api)).filter((a) => a.main_title === fields.main_title).forEach((a) => api.createdAdIds.add(a.id));

            expect(res.status(), `A ${type} file was accepted as the ad photo`).toBe(422);
        });
    }
});
