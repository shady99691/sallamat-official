import { test, expect } from '../../../fixtures/campaignsList.fixture';
import { TemplatePage } from '../../../pages/TemplatePage';
import { BASE_URL } from '../../../utils/env';

// ============================================================
//  إنشاء قالب – اسم موجود بالفعل ➜ 422 ورسالة خطأ (السيرفر هو اللي بيرفض، فمفيش قالب بيتعمل)
// ============================================================
test.describe('Create Template – Validation', () => {

    test('a template name that already exists is rejected', async ({ page }) => {
        test.setTimeout(process.env.CI || process.env.NO_PAUSE === '1' ? 180_000 : 0);
        const templateForm = new TemplatePage(page);
        const isTemplatesApi = (url: string) => /\/api\/message-templates(\?|$)/.test(url);

        // اسم قالب موجود فعلًا من الليست
        const [list] = await Promise.all([
            page.waitForResponse((r) => isTemplatesApi(r.url()) && r.request().method() === 'GET' && r.ok(), { timeout: 45000 }),
            page.goto(`${BASE_URL}/templates`, { waitUntil: 'domcontentloaded' }),
        ]);
        const data = (await list.json()).data;
        const existing = (Array.isArray(data) ? data : data.data)[0].name as string;
        expect(existing).toBeTruthy();

        await templateForm.openCreatePage();
        await templateForm.fillTemplateName(existing);
        await templateForm.fillMessageBody('Automated template content');
        const [response] = await Promise.all([
            page.waitForResponse((r) => isTemplatesApi(r.url()) && r.request().method() === 'POST', { timeout: 60000 }),
            templateForm.submitTemplate(),
        ]);

        expect(response.status(), `Duplicate template name "${existing}" was accepted`).toBe(422);
        await expect(templateForm.visibleErrors.first()).toBeVisible();
        await expect(page).toHaveURL(/create-template/);

        if (!process.env.CI && process.env.NO_PAUSE !== '1') await page.pause();
    });
});
