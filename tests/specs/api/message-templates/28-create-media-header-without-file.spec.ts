import { test, expect, json, createTemplateRequest } from '../../../fixtures/api.fixture';

// ============================================================
//  API – قوالب الرسائل: POST /message-templates (Header صورة / فيديو / ملف من غير ملف)
//  file مطلوب لما header_type = image / video / document ➜ 422 ومفيش قالب بيتعمل
// ============================================================
test.describe('API – Message templates @api', () => {

    for (const header_type of ['image', 'video', 'document']) {
        test(`create template with a ${header_type} header and no file is rejected with 422`, async ({ api }) => {
            const res = await createTemplateRequest(api, { header_type }, `POST create template (${header_type} header, no file)`);
            expect(res.status(), `A ${header_type} header without a file was accepted`).toBe(422);
            expect((await json(res)).key).toBe('validation');
        });
    }
});
