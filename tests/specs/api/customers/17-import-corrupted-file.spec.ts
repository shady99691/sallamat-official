import { test, expect } from '../../../fixtures/api.fixture';
import { corruptedXlsx } from '../../../utils/testFiles';

// ============================================================
//  API – العملاء: POST /import-customers بملف xlsx تالف
//  لازم يترفض (4xx) برسالة مفهومة من غير أي تفاصيل عن السيرفر
//  🐞 الرد فيه نص الـ exception ومسار الفولدر على السيرفر (Failed لحد ما يتصلح)
// ============================================================
test.describe('API – Customers @api @bug', () => {
    // بج معروف ➜ المفروض يقع، فمفيش retry
    test.describe.configure({ retries: 0 });

    test('import a corrupted xlsx is rejected without exposing server details', async ({ api }) => {
        test.info().annotations.push({ type: 'bug', description: 'POST /import-customers returns the raw exception with the server path for a corrupted xlsx' });

        const res = await api.post('/import-customers', undefined, { label: 'POST import (corrupted xlsx)', multipart: { file: corruptedXlsx() } });
        expect(res.status()).toBeGreaterThanOrEqual(400);
        expect(res.status()).toBeLessThan(500);
        expect(await res.text(), 'The response exposes a server path').not.toMatch(/zip:|\/var\/|\\\/var\\\/|laravel/i);
    });
});
