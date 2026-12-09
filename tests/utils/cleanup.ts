import fs from 'fs';
import { request, type APIRequestContext } from '@playwright/test';

/**
 * تنضيف الداتا اللي التستات عملتها – بيشتغل لوحده في آخر كل رن (من cleanupReporter).
 *
 * بيمسح/يوقف حاجات اسمها بتاع تست بس: الاسم لازم يبدأ بـ prefix معروف ويكون فيه timestamp (13 رقم)
 *   ➜ أي داتا حقيقية على الأكونت مستحيل تتلمس.
 *
 *  - الحملات اليدوية:   المسودات بس (الحملات اللي اتبعتت بتفضل في السجل)   DELETE /api/campaign/{id}
 *  - الحملات التلقائية: لو شغالة بتتوقف وبعدين تتمسح                    PUT  /api/automated-campaigns/{id}/enable-disable
 *                                                                        DELETE /api/automated-campaigns/{id}
 *  - مجموعات العملاء:   بتتمسح                                            DELETE /api/customer-groups/{id}
 *
 *  مش بيتلمس: القوالب (مرتبطة بـ Meta)، الحملات اللي اتبعتت، الشحنات "قيد المعالجة" (مفيش API لإلغائها).
 */

/** أسماء التستات: "Auto Campaign 1796...", "AutoGroup_1796...", "Auto Group 1796...", "Wallet Draft 1796...", "Bug evidence 1796..." */
export const TEST_DATA_NAME = /^(Auto Campaign|AutoGroup|Auto Group|Wallet|Bug evidence)(?![A-Za-z]).*(?<!\d)1\d{12}(?!\d)/;

/** الـ prefixes اللي بنبحث بيها في الـ API (filter[name]) */
const SEARCH = {
    campaigns: ['Auto Campaign', 'Wallet', 'Bug evidence'],
    groups: ['AutoGroup', 'Auto Group'],
};

export type CleanupAccount = {
    label: string;
    baseUrl: string;              // https://demo.sallamaat.com
    email: string;
    password: string;
    /** ملف جلسة محفوظ من الـ fixtures (لو موجود بنستخدمه بدل لوجين جديد) */
    storageStateFiles?: string[];
};

export type CleanupResult = { label: string; deleted: string[]; stopped: string[]; failed: string[]; skipped?: string };

type Item = { id: number; name: string; status?: string; is_active?: boolean; is_executing?: boolean };

/** https://demo.sallamaat.com ➜ https://api.demo.sallamaat.com/api */
export const apiBaseOf = (baseUrl: string) => baseUrl.replace('://', '://api.') + '/api';

/** جلسة: من ملف محفوظ لو موجود، وإلا لوجين واحد بالـ API (csrf ➜ callback/credentials) */
async function sessionFor(account: CleanupAccount): Promise<{ ctx: APIRequestContext; token: string }> {
    const saved = account.storageStateFiles?.find((f) => fs.existsSync(f));
    const ctx = await request.newContext({ baseURL: account.baseUrl, storageState: saved });

    const tokenFromSession = async () => {
        const res = await ctx.get('/api/auth/session');
        const json = res.ok() ? await res.json().catch(() => null) : null;
        return (json?.user?.accessToken as string | undefined) ?? '';
    };

    let token = saved ? await tokenFromSession() : '';
    if (!token) {
        const csrf = await (await ctx.get('/api/auth/csrf')).json();
        await ctx.post('/api/auth/callback/credentials', {
            headers: { 'X-Auth-Return-Redirect': '1', Origin: account.baseUrl },
            form: { email: account.email, password: account.password, csrfToken: csrf.csrfToken, callbackUrl: '/home' },
        });
        token = await tokenFromSession();
    }
    if (!token) {
        await ctx.dispose();
        throw new Error('login failed (no access token)');
    }
    return { ctx, token };
}

/** كل العناصر اللي اسمها فيه النص ده (كل الصفحات) */
async function listByName(ctx: APIRequestContext, url: string, token: string, name: string): Promise<Item[]> {
    const items: Item[] = [];
    for (let page = 1; page <= 20; page++) {
        const res = await ctx.get(url, {
            headers: { Authorization: `Bearer ${token}`, Accept: 'application/json' },
            params: { page, paginate: 50, 'filter[name]': name },
        });
        if (!res.ok()) throw new Error(`GET ${url} ➜ ${res.status()}`);
        const json = await res.json();
        const data = json?.data;
        const rows: Item[] = Array.isArray(data) ? data : data?.data ?? [];
        items.push(...rows);
        const last = data?.pagination?.total_pages ?? json?.pagination?.total_pages ?? data?.last_page ?? 1;
        if (!rows.length || page >= last) break;
    }
    return items;
}

const unique = (items: Item[]) => [...new Map(items.map((i) => [i.id, i])).values()];

/** dryRun: بيطبع اللي هيتمسح من غير ما يمسح حاجة (CLEANUP_DRY_RUN=1) */
export async function cleanupAccount(account: CleanupAccount, dryRun = false): Promise<CleanupResult> {
    const result: CleanupResult = { label: account.label, deleted: [], stopped: [], failed: [] };
    const { ctx, token } = await sessionFor(account);
    const api = apiBaseOf(account.baseUrl);
    const auth = { headers: { Authorization: `Bearer ${token}`, Accept: 'application/json' } };

    const run = async (label: string, call: () => Promise<{ ok(): boolean; status(): number }>, into: string[]) => {
        if (dryRun) { into.push(`[dry-run] ${label}`); return true; }
        const res = await call().catch(() => null);
        if (res?.ok()) into.push(label);
        else result.failed.push(`${label} (${res?.status() ?? 'error'})`);
        return !!res?.ok();
    };

    try {
        // ===== الحملات اليدوية: المسودات بس =====
        const manual = unique((await Promise.all(SEARCH.campaigns.map((n) => listByName(ctx, `${api}/campaign`, token, n)))).flat())
            .filter((c) => TEST_DATA_NAME.test(c.name) && c.status === 'مسودة');
        for (const c of manual) {
            await run(`مسودة: ${c.name}`, () => ctx.delete(`${api}/campaign/${c.id}`, auth), result.deleted);
        }

        // ===== الحملات التلقائية: إيقاف (لو شغالة) ➜ حذف =====
        const auto = unique((await Promise.all(SEARCH.campaigns.map((n) => listByName(ctx, `${api}/automated-campaigns`, token, n)))).flat())
            .filter((c) => TEST_DATA_NAME.test(c.name) && !c.is_executing);
        for (const c of auto) {
            if (c.is_active) {
                const ok = await run(`تلقائية: ${c.name}`, () => ctx.put(`${api}/automated-campaigns/${c.id}/enable-disable`, auth), result.stopped);
                if (!ok) continue;
            }
            await run(`تلقائية: ${c.name}`, () => ctx.delete(`${api}/automated-campaigns/${c.id}`, auth), result.deleted);
        }

        // ===== مجموعات العملاء =====
        const groups = unique((await Promise.all(SEARCH.groups.map((n) => listByName(ctx, `${api}/customer-groups`, token, n)))).flat())
            .filter((g) => TEST_DATA_NAME.test(g.name));
        for (const g of groups) {
            await run(`مجموعة: ${g.name}`, () => ctx.delete(`${api}/customer-groups/${g.id}`, auth), result.deleted);
        }
    } finally {
        await ctx.dispose();
    }
    return result;
}
