import fs from 'fs';
import path from 'path';
import { request as pwRequest, test, type APIRequestContext, type APIResponse } from '@playwright/test';
import testData from '../testdata/testdata.json';
import { sendAndLog } from './apiLogger';
import { API_URL } from './env';

/**
 * Client للـ API tests (tests/specs/api) – بيكلم الـ backend مباشرة بـ Passport bearer token.
 *
 * الـ token:
 *  - بيتعمل login واحد بس (POST /auth/merchant/login) وبيتحفظ في playwright/.auth/api-token.json (gitignored)
 *  - الرن اللي بعده بيستخدم نفس الـ token لو لسه شغال (GET /auth/merchant/show) ➜ مفيش login تاني
 *  - الـ workers بيستنوا بعض (lock file) ➜ worker واحد بس اللي بيعمل login
 *  ده عشان الـ demo بيرفض logins كتير ورا بعض (بيرجّع "البريد أو كلمة المرور غير صحيحة").
 */
const TOKEN_FILE = path.resolve('playwright/.auth/api-token.json');

/** الأكونت اللي الـ token بتاعه – الافتراضي: validUser على demo */
export type ApiAccount = { apiUrl: string; email: string; password: string; tokenFile: string };
const DEFAULT_ACCOUNT: ApiAccount = { apiUrl: API_URL, ...testData.validUser, tokenFile: TOKEN_FILE };

type Query = Record<string, string | number | boolean | Array<string | number> | undefined>;

/** { a: 1, 'filter[ids][]': [1,2] } ➜ ?a=1&filter[ids][]=1&filter[ids][]=2  (الأقواس بتفضل مقروءة في اللوج) */
function toQuery(params?: Query): string {
    if (!params) return '';
    const parts: string[] = [];
    for (const [k, v] of Object.entries(params)) {
        if (v === undefined) continue;
        for (const item of Array.isArray(v) ? v : [v]) parts.push(`${k}=${encodeURIComponent(String(item))}`);
    }
    return parts.length ? `?${parts.join('&')}` : '';
}

async function isTokenValid(ctx: APIRequestContext, token: string, apiUrl: string): Promise<boolean> {
    const res = await sendWithThrottleWait('Token check', () => ctx.get(`${apiUrl}/auth/merchant/show`, {
        headers: { Authorization: `Bearer ${token}`, Accept: 'application/json' },
    }), { extendTestTimeout: false }).catch(() => null);
    // 429 مش معناه إن الـ token بايظ ➜ نكمّل بيه بدل login جديد يزوّد الـ throttling
    return !!res && (res.ok() || res.status() === 429);
}

async function login(ctx: APIRequestContext, { apiUrl, email, password }: ApiAccount): Promise<string> {
    const res = await sendWithThrottleWait('API login', () => ctx.post(`${apiUrl}/auth/merchant/login`, {
        headers: { Accept: 'application/json' },
        data: { email, password },
    }), { extendTestTimeout: false });
    const body = await res.json().catch(() => null);
    const token = body?.data?.token as string | undefined;
    if (!res.ok() || !token) {
        // 422 = بيانات الدخول نفسها مرفوضة، 429 = throttling ➜ كل واحدة ليها حل مختلف
        const hint = res.status() === 429 ? 'throttling – استنى دقيقة وشغّل تاني'
            : res.status() === 422 ? 'الإيميل أو الباسورد مرفوضين – راجع testdata.json (وفي الـ CI: الـ secrets TEST_VALID_EMAIL / TEST_VALID_PASSWORD)'
            : 'رد غير متوقع من السيرفر';
        throw new Error(`API login failed [${res.status()}]: ${body?.msg ?? 'no token'} (${hint})`);
    }
    return token;
}

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

/**
 * 429 Too Many Requests (الـ throttle: login والباسورد حوالي 3 في الدقيقة)
 * ➜ نستنى المدة اللي السيرفر قالها (Retry-After) ونبعت تاني، بدل ما التيست يقع على حاجة مش بج.
 * وقت التيست بيزيد بنفس مدة الانتظار عشان ميعملش timeout.
 * (extendTestTimeout: false ➜ للـ login، لأن fixture الـ apiToken ليها timeout خاص بيها كافي للانتظار)
 */
const MAX_429_RETRIES = 2;
async function sendWithThrottleWait(
    label: string,
    send: () => Promise<APIResponse>,
    { extendTestTimeout = true } = {},
): Promise<APIResponse> {
    for (let attempt = 0; ; attempt++) {
        const res = await send();
        if (res.status() !== 429 || attempt >= MAX_429_RETRIES) return res;
        const retryAfter = Number(res.headers()['retry-after']);
        const waitMs = Math.min(Number.isFinite(retryAfter) && retryAfter > 0 ? retryAfter * 1000 : 20_000, 65_000) + 1_000;
        if (extendTestTimeout) {
            try { const info = test.info(); info.setTimeout(info.timeout + waitMs); } catch { /* مش جوه تيست */ }
        }
        console.log(`⏳ ${label}: 429 Too Many Requests ➜ waiting ${Math.round(waitMs / 1000)}s then retrying (${attempt + 1}/${MAX_429_RETRIES})`);
        await sleep(waitMs);
    }
}

/** token صالح: من الملف لو لسه شغال، وإلا login واحد (worker واحد بس بيعمله والباقي بيستنى) */
export async function getApiToken(account: ApiAccount = DEFAULT_ACCOUNT): Promise<string> {
    const { apiUrl, email, tokenFile } = account;
    const lockFile = tokenFile + '.lock';
    fs.mkdirSync(path.dirname(tokenFile), { recursive: true });
    const ctx = await pwRequest.newContext();
    try {
        for (let attempt = 0; attempt < 400; attempt++) {
            const cached = fs.existsSync(tokenFile) ? JSON.parse(fs.readFileSync(tokenFile, 'utf8')) : null;
            if (cached?.apiUrl === apiUrl && cached?.email === email && cached?.token
                && await isTokenValid(ctx, cached.token, apiUrl)) {
                return cached.token;
            }

            // lock: worker واحد بس يعمل login
            let fd: number | null = null;
            try { fd = fs.openSync(lockFile, 'wx'); } catch { /* حد تاني بيعمل login */ }
            if (fd === null) {
                // lock قديم (رن اتقفل في النص) ➜ نشيله (150s: أطول من أقصى انتظار للـ login مع الـ 429)
                const lock = fs.statSync(lockFile, { throwIfNoEntry: false });
                if (lock && Date.now() - lock.mtimeMs > 150_000) fs.rmSync(lockFile, { force: true });
                await sleep(500);
                continue;
            }
            try {
                const token = await login(ctx, account);
                fs.writeFileSync(tokenFile, JSON.stringify({ apiUrl, email, token }));
                return token;
            } finally {
                fs.closeSync(fd);
                fs.rmSync(lockFile, { force: true });
            }
        }
        throw new Error('Timed out waiting for the API token');
    } finally {
        await ctx.dispose();
    }
}

export type CallOptions = {
    params?: Query;
    data?: unknown;
    /** multipart/form-data (إنشاء وتعديل القوالب) – قيم نصية أو ملفات */
    multipart?: Record<string, string | number | boolean | { name: string; mimeType: string; buffer: Buffer }>;
    /** اسم الـ call في اللوج والريبورت (الافتراضي: METHOD path) */
    label?: string;
    headers?: Record<string, string>;
};

export class SallamatApi {
    /** IDs المجموعات اللي التيست عملها – الـ fixture بيمسحها بعد التيست */
    readonly createdGroupIds = new Set<number>();
    /** IDs الإعلانات اللي التيست عملها – الـ fixture بيمسحها بعد التيست */
    readonly createdAdIds = new Set<number>();
    /** IDs الحملات اليدوية (مسودات) اللي التيست عملها – بتتمسح بعد التيست */
    readonly createdCampaignIds = new Set<number>();
    /** IDs الحملات التلقائية اللي التيست عملها – بتتقفل (لو اتفعلت) وتتمسح بعد التيست */
    readonly createdAutoCampaignIds = new Set<number>();
    /** IDs تصنيفات الحملات اللي التيست عملها – بتتمسح بعد التيست */
    readonly createdCategoryIds = new Set<number>();

    constructor(
        readonly ctx: APIRequestContext,
        private readonly token: string | null,
        /** الافتراضي demo – تستات محادثات واتساب بتبعت WALLET_API_URL (dev) */
        private readonly baseUrl: string = API_URL,
    ) {}

    /** نفس الـ client من غير Authorization header (لتستات 401) */
    withoutToken(): SallamatApi {
        return new SallamatApi(this.ctx, null, this.baseUrl);
    }

    /** بيبعت الـ request ويطبع Payload / Response في التيرمنال والريبورت */
    async call(method: 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE', apiPath: string, opts: CallOptions = {}): Promise<APIResponse> {
        const url = `${this.baseUrl}${apiPath}${toQuery(opts.params)}`;
        const headers: Record<string, string> = { Accept: 'application/json', ...opts.headers };
        if (this.token) headers.Authorization = `Bearer ${this.token}`;
        return sendAndLog(
            opts.label ?? `${method} ${apiPath}`,
            method,
            url,
            (opts.multipart ?? opts.data) as Record<string, unknown> | undefined,
            () => sendWithThrottleWait(opts.label ?? `${method} ${apiPath}`,
                () => this.ctx.fetch(url, { method, headers, ...(opts.multipart ? { multipart: opts.multipart } : { data: opts.data }) })),
        );
    }

    get(apiPath: string, opts?: CallOptions) { return this.call('GET', apiPath, opts); }
    post(apiPath: string, data?: unknown, opts?: CallOptions) { return this.call('POST', apiPath, { ...opts, data }); }
    put(apiPath: string, data?: unknown, opts?: CallOptions) { return this.call('PUT', apiPath, { ...opts, data }); }
    delete(apiPath: string, data?: unknown, opts?: CallOptions) { return this.call('DELETE', apiPath, { ...opts, data }); }

    /** مسح من غير لوج (للتنضيف بعد التيست) */
    async quietDelete(apiPath: string): Promise<number> {
        return this.quiet('DELETE', apiPath);
    }

    /** request من غير لوج (للتنضيف بعد التيست) ➜ الـ status (0 = network error) */
    async quiet(method: 'GET' | 'PUT' | 'DELETE', apiPath: string): Promise<number> {
        const res = await this.ctx.fetch(`${this.baseUrl}${apiPath}`, {
            method,
            headers: { Accept: 'application/json', ...(this.token ? { Authorization: `Bearer ${this.token}` } : {}) },
        }).catch(() => null);
        return res?.status() ?? 0;
    }

    /** GET من غير لوج ➜ JSON body (أو null) */
    async quietJson(apiPath: string): Promise<any> {
        const res = await this.ctx.get(`${this.baseUrl}${apiPath}`, {
            headers: { Accept: 'application/json', ...(this.token ? { Authorization: `Bearer ${this.token}` } : {}) },
        }).catch(() => null);
        return res?.ok() ? res.json().catch(() => null) : null;
    }
}

/** body الـ response كـ JSON (بيرمي error واضح لو مش JSON) */
export async function json<T = any>(res: APIResponse): Promise<T> {
    const text = await res.text();
    try {
        return JSON.parse(text) as T;
    } catch {
        throw new Error(`Response is not JSON [${res.status()}]: ${text.slice(0, 300)}`);
    }
}
