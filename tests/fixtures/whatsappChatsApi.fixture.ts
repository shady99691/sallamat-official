import crypto from 'crypto';
import { test as base, expect } from '@playwright/test';
import testData from '../testdata/testdata.json';
import { SallamatApi, getApiToken, json } from '../utils/apiClient';
import { WALLET_API_URL } from '../utils/env';
import type { ApiConversation, ApiMessage, ApiChatTemplate } from '../utils/chatsTypes';

/**
 * Fixture لتستات الـ API بتاعة محادثات واتساب (أكونت المحفظة على dev):
 *  - api           ➜ client بـ bearer token (login واحد بس – playwright/.auth/api-token-wallet.json)
 *  - conversation  ➜ المحادثة مع رقم التستات (walletUser.recipientPhone). بعد التيست بترجع زي ما كانت
 *                    (مؤرشفة / غير مقروءة)
 *
 * الأمان: كل التستات بتشتغل على محادثة رقم التستات بس ➜ مفيش عميل حقيقي بيوصله حاجة.
 */
type WalletUser = { email: string; password: string; templateName: string; recipientPhone: string };
export const walletUser = (testData as unknown as { walletUser: WalletUser }).walletUser;

export const CHATS = '/whatsapp/official/conversations';
export const MESSAGES = '/whatsapp/official/messages';
export const MISSING_UUID = '00000000-0000-4000-8000-000000000000';
export const newId = () => crypto.randomUUID();

/** التيستات اللي بتبعت رسالة واتساب حقيقية */
export const REAL_SEND_SKIP = 'Sends a real WhatsApp message to the test number – run with ALLOW_SPEND=1';
export const realSendAllowed = () => process.env.ALLOW_SPEND === '1';

export async function listConversations(api: SallamatApi, params: Record<string, string | number> = {}, label = 'GET conversations'): Promise<ApiConversation[]> {
    const res = await api.get(CHATS, { params, label });
    expect(res.status()).toBe(200);
    return (await json(res)).data.conversations;
}

export async function getMessages(api: SallamatApi, uuid: string, params: Record<string, string | number> = {}, label = 'GET messages'):
    Promise<{ messages: ApiMessage[]; has_more: boolean; next_before: string | null }> {
    const res = await api.get(`${CHATS}/${uuid}/messages`, { params, label });
    expect(res.status()).toBe(200);
    return (await json(res)).data;
}

export async function getConversation(api: SallamatApi, uuid: string, label = 'GET conversation'): Promise<ApiConversation> {
    const res = await api.get(`${CHATS}/${uuid}`, { label });
    expect(res.status()).toBe(200);
    return (await json(res)).data;
}

export async function listChatTemplates(api: SallamatApi, uuid: string, params: Record<string, string | number> = {}): Promise<ApiChatTemplate[]> {
    const res = await api.get(`${CHATS}/${uuid}/templates`, { params, label: 'GET chat templates' });
    expect(res.status()).toBe(200);
    return (await json(res)).data.templates;
}

export const test = base.extend<{ api: SallamatApi; conversation: ApiConversation }, { chatsToken: string }>({

    chatsToken: [async ({}, use) => {
        if (!walletUser?.email) throw new Error('walletUser is missing in tests/testdata/testdata.json');
        await use(await getApiToken({
            apiUrl: WALLET_API_URL, email: walletUser.email, password: walletUser.password,
            tokenFile: 'playwright/.auth/api-token-wallet.json',
        }));
    }, { scope: 'worker', timeout: 420_000 }],

    api: async ({ request, chatsToken }, use) => {
        await use(new SallamatApi(request, chatsToken, WALLET_API_URL));
    },

    conversation: async ({ api }, use) => {
        const find = async (archived: 0 | 1) => (await listConversations(api, { 'filter[search]': walletUser.recipientPhone, 'filter[archived]': archived }, 'GET test conversation'))
            .find((c) => c.customer.phone === walletUser.recipientPhone);
        const original = await find(0) ?? await find(1);
        expect(original, `No conversation with the test number ${walletUser.recipientPhone} – send a WhatsApp message from it first`).toBeTruthy();
        await use(original!);

        // المحادثة ترجع زي ما كانت
        const now = (await api.quietJson(`${CHATS}/${original!.uuid}`))?.data as ApiConversation | undefined;
        if (!now) return;
        if (now.is_archived !== original!.is_archived) await api.post(`${CHATS}/${now.uuid}/${original!.is_archived ? 'archive' : 'unarchive'}`, undefined, { label: 'POST restore archive state' });
        if (now.is_unread !== original!.is_unread) await api.post(`${CHATS}/${now.uuid}/${original!.is_unread ? 'unread' : 'read'}`, undefined, { label: 'POST restore read state' });
    },
});

export { expect, json };
