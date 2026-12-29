import { test, expect } from '../../../fixtures/whatsappChats.fixture';
import { WhatsAppChatsPage } from '../../../pages/WhatsAppChatsPage';

// ============================================================
//  محادثات واتساب – فتح الصفحة من القايمة (UC-1 خطوة 1 و 4)
// ============================================================
test.describe('WhatsApp Chats – Page', () => {

    test('the page opens from the menu with its tabs, search and filters', async ({ chats, page }) => {
        await page.goto(new URL('/home', WhatsAppChatsPage.URL).href, { waitUntil: 'domcontentloaded' });
        // بوب أب "ما هو الجديد" ممكن يظهر وقت الضغطة وياكلها ➜ نضغط تاني لو الصفحة متفتحتش
        await expect(async () => {
            await page.getByText('محادثات WhatsApp', { exact: true }).filter({ visible: true }).first().click();
            await expect(page).toHaveURL(/\/whatsapp-chats/, { timeout: 7_000 });
        }).toPass({ timeout: 40_000 });
        await expect(chats.title).toBeVisible({ timeout: 20_000 });
        await expect(chats.searchInput).toBeVisible();
        await expect(chats.allTab).toHaveAttribute('aria-selected', 'true');
        await expect(chats.unreadTab).toBeVisible();
        await expect(page.getByText('اختر محادثة لعرض الرسائل')).toBeVisible();
    });
});
