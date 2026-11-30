// بيسجّل كل GET endpoint المنصة بتطلبه وإنت بتتصفح ➜ performance/endpoints.txt
// التشغيل: node performance/capture-endpoints.js  (وبعد ما تلف على كل الصفحات اقفل المتصفح)
const fs = require('fs');
const path = require('path');
const { chromium } = require('@playwright/test');

const WEB = process.env.CAPTURE_WEB || 'https://demo.sallamaat.com';
const API_HOST = process.env.CAPTURE_API_HOST || 'api.demo.sallamaat.com';
const OUT = process.env.CAPTURE_OUT || path.join(__dirname, 'endpoints.txt');
const CSV = process.env.CAPTURE_CSV || path.join(__dirname, 'users.csv');
const AUTO = Boolean(process.env.CAPTURE_AUTO); // للتجربة بس: من غير تصفح يدوي
const PAGES = ['/home', '/customers', '/manual-campaigns', '/automated-campaigns', '/whatsapp-widget', '/settings'];

(async () => {
    const [, row] = fs.readFileSync(CSV, 'utf8').split(/\r?\n/);
    const [email, password] = row.split(',').map((v) => v.replace(/^"|"$/g, ''));

    const browser = await chromium.launch({ headless: AUTO });
    const context = await browser.newContext({ viewport: null });
    const found = new Set();

    context.on('request', (request) => {
        const url = new URL(request.url());
        if (request.method() !== 'GET' || url.host !== API_HOST) return;
        const line = url.pathname + url.search;
        if (found.has(line)) return;
        found.add(line);
        fs.writeFileSync(OUT, [...found].sort().join('\n') + '\n');
        console.log(`[${found.size}] ${line}`);
    });

    const { csrfToken } = await (await context.request.get(`${WEB}/api/auth/csrf`)).json();
    const login = await context.request.post(`${WEB}/api/auth/callback/credentials`, {
        headers: { 'X-Auth-Return-Redirect': '1', Origin: WEB },
        form: { email, password, csrfToken, callbackUrl: '/home' },
    });
    if (!login.ok() || (await login.text()).includes('error=')) {
        await browser.close();
        throw new Error('Login failed. Check users.csv, or wait 2 minutes (login throttling).');
    }

    const page = await context.newPage();
    for (const route of PAGES) {
        await page.goto(WEB + route).catch((e) => console.log(`skip ${route}: ${e.message.split('\n')[0]}`));
        await page.waitForTimeout(AUTO ? 800 : 4000);
    }

    if (!AUTO) {
        console.log('\n>>> دلوقتي لف بإيدك على باقي الصفحات (الإعلانات، القوالب، الفلاتر، التفاصيل)، وبعدين اقفل المتصفح.\n');
        await new Promise((resolve) => browser.on('disconnected', resolve));
    } else {
        await browser.close();
    }
    console.log(`\n${found.size} endpoints saved to ${OUT}`);
})().catch((e) => {
    console.error(e.message);
    process.exit(1);
});
