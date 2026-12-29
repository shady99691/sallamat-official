import { test, expect, walletUser } from '../../../fixtures/whatsappChats.fixture';

// ============================================================
//  محادثات واتساب – لوحة تفاصيل العميل = الـ API، وقفلها (UC-1: معلومات العميل)
// ============================================================
test.describe('WhatsApp Chats – Customer', () => {

    test('the customer panel matches the API and closes', async ({ chats, page }) => {
        const c = (await chats.open()).find((x) => x.customer.phone === walletUser.recipientPhone);
        test.skip(!c, `No active conversation with ${walletUser.recipientPhone}`);
        await chats.openConversation(c!.customer.name ?? c!.customer.phone!);
        const details = page.waitForResponse((r) => r.url().endsWith('/customer') && r.ok());
        const orders = page.waitForResponse((r) => r.url().includes('/customer/orders') && r.ok());
        await chats.chooseAction('عرض تفاصيل العميل');
        const { customer } = (await (await details).json()).data;
        const list = (await (await orders).json()).data.orders as Array<{ number: string }>;
        test.skip(!customer, 'The test number is not a store customer');
        await expect(chats.customerPanel).toContainText(`${customer.total_orders} طلب`);
        await expect(chats.customerPanel).toContainText(`${customer.abandoned_carts} سلة`);
        for (const p of customer.total_purchases) await expect(chats.customerPanel).toContainText(String(p.amount));
        for (const o of list) await expect(chats.customerPanel).toContainText(o.number);
        await chats.customerPanel.getByRole('button', { name: 'إغلاق اللوحة' }).click();
        await expect(chats.customerPanel).toBeHidden();
    });
});
