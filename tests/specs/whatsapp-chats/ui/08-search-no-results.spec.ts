import { test, expect } from '../../../fixtures/whatsappChats.fixture';

// ============================================================
//  محادثات واتساب – بحث من غير نتايج ➜ "لا توجد نتائج." و"مسح الكل" بيرجّع القائمة (Alternative 3)
// ============================================================
test.describe('WhatsApp Chats – List', () => {

    test('a search without results shows the message and can be cleared', async ({ chats }) => {
        const count = (await chats.open()).length;
        await chats.search('no-such-customer-qa');
        await expect(chats.list.getByText('لا توجد نتائج.')).toBeVisible();
        await expect(chats.rows).toHaveCount(0);
        await chats.clearAll.click();
        await expect(chats.searchInput).toHaveValue('');
        await expect(chats.rows).toHaveCount(count);
    });
});
