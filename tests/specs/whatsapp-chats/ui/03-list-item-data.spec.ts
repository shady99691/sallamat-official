import { test, expect } from '../../../fixtures/whatsappChats.fixture';
import { WhatsAppChatsPage } from '../../../pages/WhatsAppChatsPage';

// ============================================================
//  محادثات واتساب – بيانات كل محادثة في القائمة = الـ API (UC-1 خطوة 6)
//  الاسم، مقتطف آخر رسالة، الوقت، مؤشر نافذة الـ 24 ساعة، وبنفس ترتيب الـ API
// ============================================================
test.describe('WhatsApp Chats – List', () => {

    test('conversation rows match the API', async ({ chats }) => {
        const rows = await chats.open();
        test.skip(!rows.length, 'No conversations on the account');
        await expect(chats.rows).toHaveCount(rows.length);
        for (const [i, c] of rows.entries()) {
            const row = chats.rows.nth(i);
            await expect(row).toContainText(c.customer.name ?? c.customer.phone ?? 'عميل WhatsApp');
            const preview = c.last_message?.preview ?? c.last_message?.file_name;
            if (preview) await expect(row).toContainText(preview.split('\n')[0].slice(0, 30));
            await expect(row.getByRole('img', { name: `${c.window.is_open ? 'داخل' : 'خارج'} نافذة الـ 24 ساعة` })).toBeVisible();
            if (new Date(c.last_message!.at).toDateString() === new Date().toDateString()) {
                await expect(row).toContainText(WhatsAppChatsPage.time(c.last_message!.at));
            }
        }
    });
});
