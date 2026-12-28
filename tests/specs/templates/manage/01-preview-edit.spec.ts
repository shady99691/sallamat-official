import { test, expect } from '../../../fixtures/templatesList.fixture';

// ============================================================
//  القوالب – معاينة القالب ➜ تعديل القالب ➜ إرسال للمراجعة
//  (على قالب تست معتمد – القالب الجديد بيبقى قيد الانتظار وزرار التعديل بتاعه مقفول)
//  بعد التعديل القالب بيرجع لـ Meta للمراجعة
// ============================================================
test.describe('Templates – Preview & Edit', () => {
    test.use({ headerType: 'text' });

    test('preview shows the template details and can be closed', async ({ templatesList, template }) => {
        await templatesList.findTemplate(template.name);
        await templatesList.openPreview(template.name);

        await expect(templatesList.previewDialog).toContainText(template.name);
        await expect(templatesList.previewDialog).toContainText(template.body);

        await templatesList.closePreview();
    });

    test('edit template data then send for review', async ({ page, templatesList, template }) => {
        const edited = { header: 'Edited Header', body: `Edited Body ${Date.now()}`, footer: 'Edited Footer' };

        await templatesList.findTemplate(template.name);
        await templatesList.openEdit(template.name);

        // الحقول الحالية بتظهر بالداتا القديمة
        await expect(templatesList.bodyTextarea).toHaveValue(template.body);

        await templatesList.editFields(edited);
        await expect(templatesList.bodyTextarea).toHaveValue(edited.body);

        // إرسال للمراجعة ➜ لازم يتبعت الـ request بنجاح
        const saved = page.waitForResponse(
            (r) => /template/i.test(r.url()) && ['PUT', 'PATCH', 'POST'].includes(r.request().method()),
            { timeout: 60000 },
        );
        await templatesList.submitForReview();
        expect((await saved).status()).toBeLessThan(400);

        // نرجع للقائمة ونتأكد إن المحتوى الجديد ظهر في المعاينة
        await templatesList.openFromSidebar();
        await templatesList.findTemplate(template.name);
        // القائمة بتعرض النسخة القديمة لحظات لحد ما الـ API يرد ➜ نستنى المحتوى الجديد في الكارت قبل المعاينة
        await expect(templatesList.card(template.name)).toContainText(edited.body, { timeout: 30000 });
        await templatesList.openPreview(template.name);
        await expect(templatesList.previewDialog).toContainText(edited.body);
    });
});
