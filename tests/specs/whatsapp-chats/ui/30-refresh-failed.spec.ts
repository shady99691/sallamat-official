import { test, expect } from '../../../fixtures/whatsappChats.fixture';

// ============================================================
//  محادثات واتساب – تعذر التحديث: آخر بيانات محفوظة بتفضل + رسالة + "إعادة المحاولة" (Alternative 2)
// ============================================================
test.describe('WhatsApp Chats – Connection', () => {

    test('a failed refresh keeps the saved data and can be retried', async ({ chats, mock, page }) => {
        test.slow();
        await mock.install(page);
        await chats.open();
        await expect(chats.row('عميل تجريبي')).toBeVisible();
        mock.on('GET updates', { status: 503 });
        const error = page.getByText('تعذر تحديث المحادثات. يرجى المحاولة مرة أخرى.').first();
        await expect(error).toBeVisible({ timeout: 60_000 });
        await expect(chats.row('عميل تجريبي')).toBeVisible();
        mock.off('GET updates');
        await page.getByRole('button', { name: 'إعادة المحاولة' }).first().click();
        await expect(error).toBeHidden({ timeout: 20_000 });
    });
});
