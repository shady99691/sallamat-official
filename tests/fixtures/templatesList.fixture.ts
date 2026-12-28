import { test as base, expect } from './campaignsList.fixture';
import { approvedTestTemplates, linkedTemplateIds } from './api.fixture';
import { TemplatesListPage } from '../pages/TemplatesListPage';
import { CustomersListPage } from '../pages/CustomersListPage';
import { SallamatApi, getApiToken } from '../utils/apiClient';

/**
 * Fixture لتستات إدارة القوالب (معاينة / تعديل / حذف):
 * - نفس الـ session المشتركة (login مرة واحدة لكل worker)
 * - template: قالب تست **معتمد** موجود على الأكونت (اسمه بيبدأ بـ "Auto Template" ومش مربوط بحملة).
 *   القالب الجديد بيبقى "قيد الانتظار" عند Meta ➜ زرار التعديل بيبقى مقفول والحذف بيترفض (422)، فمينفعش نعمل واحد جديد ونشتغل عليه
 *   ➜ مفيش قالب حقيقي بيتلمس. ولو مفيش قالب مناسب التيست بيتعمله Skip
 * - headerType: نوع الهيدر المطلوب في القالب (الافتراضي none)
 * - بيفتح صفحة القوالب، وبعد التيست page.pause إلا لو CI أو NO_PAUSE=1
 *
 * الاستخدام:
 *   test.use({ headerType: 'text' });
 *   test('...', async ({ templatesList, template }) => { ... })
 */
type Fixtures = {
    headerType: 'none' | 'text';
    templatesList: TemplatesListPage;
    template: { id: number; name: string; body: string };
};

export const test = base.extend<Fixtures>({

    headerType: ['none', { option: true }],

    template: async ({ request, headerType }, use, testInfo) => {
        testInfo.setTimeout(process.env.CI || process.env.NO_PAUSE === '1' ? 180_000 : 0);
        const api = new SallamatApi(request, await getApiToken());
        const linked = await linkedTemplateIds(api);
        const found = (await approvedTestTemplates(api))
            .find((t) => t.is_editable && t.header_type === headerType && !linked.has(t.id));
        testInfo.skip(!found, `No approved "Auto Template" with header "${headerType}" that is not linked to a campaign (wait for Meta to approve new ones)`);
        await use({ id: found!.id, name: found!.name, body: found!.content });
    },

    templatesList: async ({ page, template: _ }, use) => {
        const list = new TemplatesListPage(page);
        await page.goto(CustomersListPage.URL, { waitUntil: 'domcontentloaded' });
        await list.openFromSidebar();
        list.enableApiLogging({ urlFilter: /template/i });

        await use(list);

        if (!process.env.CI && process.env.NO_PAUSE !== '1') {
            await page.pause();
        }
    },
});

export { expect };
