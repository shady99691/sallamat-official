import { test, expect } from '../../../fixtures/whatsappChats.fixture';

// ============================================================
//  محادثات واتساب – حالة الاتصال والرقم وآخر تحديث ناجح = الـ API (UC-1 خطوة 2)
// ============================================================
test.describe('WhatsApp Chats – Connection', () => {

    test('the header shows the connection status, phone and last update from the API', async ({ chats, page }) => {
        const res = page.waitForResponse((r) => r.url().endsWith('/conversations/summary') && r.ok());
        await chats.open();
        const { connection } = (await (await res).json()).data;
        await expect(page.getByText(connection.is_connected ? 'متصل:' : 'غير متصل:', { exact: true })).toBeVisible();
        await expect(page.getByText(connection.phone, { exact: true }).first()).toBeVisible();
        await expect(page.getByText('آخر تحديث ناجح:')).toContainText(connection.last_updated_at.slice(0, 16).replace('T', ' '));
    });
});
