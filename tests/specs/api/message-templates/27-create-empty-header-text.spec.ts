import { test, expect, json, createTemplateRequest } from '../../../fixtures/api.fixture';

// ============================================================
//  API – قوالب الرسائل: POST /message-templates (Header نص وفاضي)
//  header_text مطلوب لما header_type = text ➜ 422 ومفيش قالب بيتعمل
// ============================================================
test.describe('API – Message templates @api', () => {

    test('create template with an empty text header is rejected with 422', async ({ api }) => {
        const res = await createTemplateRequest(api, { header_type: 'text', header_text: '' }, 'POST create template (empty header text)');
        expect(res.status(), 'A text header without text was accepted').toBe(422);
        expect((await json(res)).key).toBe('validation');
    });
});
