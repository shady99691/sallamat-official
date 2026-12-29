import { test, expect } from '../../../fixtures/whatsappChats.fixture';

// ============================================================
//  محادثات واتساب – لينك محادثة مش موجودة ➜ "تعذر عرض المحادثة حاليا" (Alternative 10)
// ============================================================
test.describe('WhatsApp Chats – Conversation', () => {

    test('a link to a missing conversation shows the unavailable message', async ({ chats, page }) => {
        await chats.open('00000000-0000-4000-8000-000000000000');
        await expect(page.getByText('تعذر عرض المحادثة حاليا')).toBeVisible({ timeout: 15_000 });
        await expect(chats.searchInput).toBeVisible();
    });
});
