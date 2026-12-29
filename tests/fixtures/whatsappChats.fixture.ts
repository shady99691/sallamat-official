import { test as walletTest, expect, walletUser } from './wallet.fixture';
import { WhatsAppChatsPage } from '../pages/WhatsAppChatsPage';
import { ChatsMock } from '../utils/chatsMock';

/**
 * Fixture لتستات الـ UI بتاعة محادثات واتساب – نفس أكونت وجلسة المحفظة (dev):
 *  - chats          ➜ الصفحة على الـ backend الحقيقي
 *  - mock           ➜ محاكي الـ backend (tests/utils/chatsMock.ts) – لازم mock.install() قبل chats.open()
 *  - blockedSends   ➜ أمان: أي إرسال حقيقي (نص / مرفق / قالب / إعادة إرسال) بيتمنع قبل ما يوصل للسيرفر
 *
 * test.use({ allowRealSend: true }) ➜ الإرسال الحقيقي مسموح في التيست ده بس (تستات @spend)
 */
type Fixtures = {
    chats: WhatsAppChatsPage;
    mock: ChatsMock;
    blockedSends: string[];
    allowRealSend: boolean;
};

export const test = walletTest.extend<Fixtures>({
    allowRealSend: [false, { option: true }],

    blockedSends: [async ({ page, allowRealSend }, use) => {
        const blocked: string[] = [];
        if (!allowRealSend) {
            await page.route(/\/official\/(conversations\/[^/]+\/messages\/(text|media|template)|messages\/[^/]+\/resend)/, async (route) => {
                blocked.push(route.request().url());
                console.log(`🛑 Blocked real WhatsApp send: ${route.request().url()}`);
                await route.abort('blockedbyclient');
            });
        }
        await use(blocked);
    }, { auto: true }],

    mock: async ({}, use) => { await use(new ChatsMock()); },

    chats: async ({ page, blockedSends }, use, testInfo) => {
        const noPause = !!process.env.CI || process.env.NO_PAUSE === '1';
        testInfo.setTimeout(noPause ? 90_000 : 0);
        const chats = new WhatsAppChatsPage(page);
        chats.enableApiLogging({ urlFilter: /\/official\/(conversations|messages)/ });
        await use(chats);
        expect(blockedSends, 'The test tried to send a real WhatsApp message').toEqual([]);
        if (!noPause) await page.pause();
    },
});

export { expect, walletUser };
