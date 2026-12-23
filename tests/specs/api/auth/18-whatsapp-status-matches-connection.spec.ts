import { test, expect, json } from '../../../fixtures/api.fixture';

// ============================================================
//  API – التاجر الحالي: حالة الواتساب في GET /auth/merchant/show
//  لازم تطابق الاتصال الفعلي في GET /whatsapp/official/status (قراءة بس – مبيغيّرش حاجة)
//  🐞 القناة الشغالة official ومتصلة، و /show بيرجّع "غير متصل" ورقم null
//     (نفس حالة قناة الـ web المقفولة) – Failed لحد ما يتصلح
// ============================================================
test.describe('API – Authentication @api @bug', () => {
    // بج معروف ➜ المفروض يقع، فمفيش retry (الإعادة بتضيّع وقت ولوجين على الأكونت)
    test.describe.configure({ retries: 0 });

    test('show returns the WhatsApp status of the active channel', async ({ api }) => {
        test.info().annotations.push({ type: 'bug', description: 'GET /auth/merchant/show returns whatsapp_status "غير متصل" and whatsapp_phone null while the active official channel is connected' });

        const statusRes = await api.get('/whatsapp/official/status', { label: 'GET official WhatsApp status' });
        expect(statusRes.status()).toBe(200);
        const connection = (await json(statusRes)).data;
        // المقارنة ليها معنى بس والقناة الرسمية هي الشغالة ومتصلة
        test.skip(connection.active_channel !== 'official' || connection.active_status !== 'connected',
            'The official WhatsApp channel is not active and connected on this account');

        const showRes = await api.get('/auth/merchant/show', { label: 'GET show' });
        expect(showRes.status()).toBe(200);
        const merchant = (await json(showRes)).data;

        // soft ➜ الاتنين يظهروا في الريبورت حتى لو الأول وقع
        const digits = (phone: unknown) => String(phone ?? '').replace(/\D/g, '');
        expect.soft(merchant.whatsapp_status, 'whatsapp_status does not match the connected channel').toMatch(/^(متصل|connected)$/i);
        expect.soft(digits(merchant.whatsapp_phone), 'whatsapp_phone does not match the connected number').toBe(digits(connection.official.phone_number));
    });
});
