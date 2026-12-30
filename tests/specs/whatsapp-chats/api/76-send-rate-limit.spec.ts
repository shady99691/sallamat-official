import { test, expect, json, CHATS } from '../../../fixtures/whatsappChatsApi.fixture';
import { WALLET_API_URL } from '../../../utils/env';

// ============================================================
//  محادثات واتساب – إرسال كتير ورا بعض ➜ 429 برسالة واضحة (security)
//  كل الطلبات من غير client_message_id ➜ مرفوضة، فمفيش أي رسالة بتتبعت
// ============================================================
test.describe('API – WhatsApp Chats @api', () => {

    test('too many send requests are limited (429)', async ({ api, conversation, chatsToken }) => {
        // ctx مباشرة: الـ client العادي بيستنى ويعيد لوحده لما ياخد 429
        const url = `${WALLET_API_URL}${CHATS}/${conversation.uuid}/messages/text`;
        let res;
        for (let i = 0; i < 60; i++) {
            res = await api.ctx.post(url, { headers: { Accept: 'application/json', Authorization: `Bearer ${chatsToken}` }, data: {} });
            if (res.status() === 429) break;
            expect(res.status()).toBe(422);
        }
        expect(res!.status(), 'No rate limit after 60 requests').toBe(429);
        expect((await json(res!)).msg).toContain('يرجى الانتظار قليلًا');
    });
});
