import { test as base, expect } from './campaignsList.fixture';
import type { Page } from '@playwright/test';
import { BASE_URL } from '../utils/env';
import { TemplatePage } from '../pages/TemplatePage';
import { AdPage } from '../pages/AdPage';
import { ManualCampaignPage } from '../pages/ManualCampaignPage';
import { AutoCampaignPage } from '../pages/AutoCampaignPage';
import { CustomersPage } from '../pages/CustomersPage';

/**
 * Fixture لتستات الـ validation (بيانات غلط) في شاشات الإنشاء:
 * - نفس الـ session المشتركة (login مرة واحدة لكل worker)
 * - كل fixture بيفتح شاشة الإنشاء بتاعته جاهزة
 * - blockedWrites: أي طلب كتابة (POST / PUT / DELETE) للـ API بيتقفل ويتسجل ➜ مفيش داتا بتتعمل حتى لو فيه بج،
 *   والتيست بيتأكد إن الفورم الغلط متبعتش. (رفع العملاء مش مقفول: السيرفر هو اللي بيرفض الملف)
 * - بعد التيست: البراوزر يفضل مفتوح (page.pause) إلا لو CI أو NO_PAUSE=1
 */
type Fixtures = {
    blockedWrites: string[];
    templateForm: TemplatePage;
    adForm: AdPage;
    manualForm: ManualCampaignPage;
    autoForm: AutoCampaignPage;
    uploadDialog: CustomersPage;
};

const API = BASE_URL.replace('://', '://api.');

async function pauseIfLocal(page: Page) {
    if (!process.env.CI && process.env.NO_PAUSE !== '1') await page.pause();
}

export const test = base.extend<Fixtures>({

    blockedWrites: async ({ page }, use, testInfo) => {
        testInfo.setTimeout(process.env.CI || process.env.NO_PAUSE === '1' ? 180_000 : 0);
        const writes: string[] = [];
        await page.route((url) => url.href.startsWith(API), async (route) => {
            const method = route.request().method();
            if (['GET', 'HEAD', 'OPTIONS'].includes(method)) return route.fallback();
            writes.push(`${method} ${new URL(route.request().url()).pathname}`);
            await route.abort();
        });
        await use(writes);
    },

    templateForm: async ({ page, blockedWrites: _ }, use) => {
        const form = new TemplatePage(page);
        await form.openCreatePage();
        await use(form);
        await pauseIfLocal(page);
    },

    adForm: async ({ page, blockedWrites: _ }, use) => {
        const form = new AdPage(page);
        await form.openCreatePage();
        await use(form);
        await pauseIfLocal(page);
    },

    manualForm: async ({ page, blockedWrites: _ }, use) => {
        const form = new ManualCampaignPage(page);
        await form.openCreatePage();
        await use(form);
        await pauseIfLocal(page);
    },

    autoForm: async ({ page, blockedWrites: _ }, use) => {
        const form = new AutoCampaignPage(page);
        await form.openCreatePage();
        await use(form);
        await pauseIfLocal(page);
    },

    uploadDialog: async ({ page }, use, testInfo) => {
        testInfo.setTimeout(process.env.CI || process.env.NO_PAUSE === '1' ? 180_000 : 0);
        const customers = new CustomersPage(page);
        await page.goto(`${BASE_URL}/customers`, { waitUntil: 'domcontentloaded' });
        customers.enableApiLogging({ urlFilter: /import-customers/, newOnly: false });
        await customers.clickManualUpload();
        await use(customers);
        await pauseIfLocal(page);
    },
});

export { expect };
