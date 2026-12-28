import { test, expect } from '../../../fixtures/api.fixture';
import { largeCsv } from '../../../utils/testFiles';

// ============================================================
//  API – العملاء: POST /import-customers بملف أكبر من 5MB (الحد المكتوب في شاشة الرفع)
//  لازم يترفض بسبب الحجم (413 / 422). أعمدة الملف غلط ➜ مستحيل يضيف عملاء
//  🐞 السيرفر بيقرا الملف ويرد برسالة الأعمدة الناقصة، يعني الحجم مش بيتراجع (Failed لحد ما يتصلح)
// ============================================================
test.describe('API – Customers @api @bug', () => {
    // بج معروف ➜ المفروض يقع، فمفيش retry
    test.describe.configure({ retries: 0 });

    test('import a file above 5MB is rejected because of its size', async ({ api }) => {
        test.info().annotations.push({ type: 'bug', description: 'POST /import-customers reads a 5.5MB file instead of rejecting it for its size (limit shown in the UI: 5MB)' });

        const res = await api.post('/import-customers', undefined, { label: 'POST import (5.5MB csv)', multipart: { file: largeCsv(5.5) } });
        expect([413, 422], `Got ${res.status()}: the size was not checked`).toContain(res.status());
        expect(await res.text(), 'The file was read, not rejected for its size').not.toContain('الأعمدة الناقصة');
    });
});
