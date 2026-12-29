import { test, expect } from '../../../fixtures/whatsappChats.fixture';
import { mockMessage } from '../../../utils/chatsMock';

// ============================================================
//  محادثات واتساب – تحميل مرفق من المحادثة (UC-1: عارض المرفق)
// ============================================================
test.describe('WhatsApp Chats – Conversation', () => {

    test('a document can be downloaded', async ({ chats, mock, page }) => {
        mock.messages[mock.first.uuid] = [mockMessage({ type: 'document', body: null, media: { status: 'stored', mime: 'text/plain', file_name: 'qa-file.txt', size: 7, url: null } })];
        await mock.install(page);
        await page.route(/\/official\/messages\/[^/]+\/media$/, (r) => r.fulfill({ status: 200, contentType: 'text/plain', headers: { 'access-control-allow-origin': '*' }, body: 'qa file' }));
        await chats.open();
        await chats.openConversation('عميل تجريبي');
        const download = page.waitForEvent('download');
        await chats.bubble('qa-file.txt').getByRole('button', { name: 'تحميل الملف' }).click();
        expect((await download).suggestedFilename()).toBe('qa-file.txt');
    });
});
