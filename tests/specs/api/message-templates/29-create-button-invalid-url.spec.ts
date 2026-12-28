import { test, expect, json, createTemplateRequest } from '../../../fixtures/api.fixture';

// ============================================================
//  API – قوالب الرسائل: POST /message-templates (زر رابط بقيمة فاضية / مش رابط)
//  btn_value مطلوب ولازم يكون رابط لما btn_type = link ➜ 422 ومفيش قالب بيتعمل
// ============================================================
test.describe('API – Message templates @api', () => {

    for (const [name, btn_value] of [['an empty URL', ''], ['an invalid URL', 'not a url']]) {
        test(`create template with a link button and ${name} is rejected with 422`, async ({ api }) => {
            const res = await createTemplateRequest(api, {
                'buttons[0][position]': '0',
                'buttons[0][btn_type]': 'link',
                'buttons[0][btn_text]': 'زر',
                'buttons[0][btn_value]': btn_value,
            }, `POST create template (link button, ${name})`);
            expect(res.status(), `A link button with ${name} was accepted`).toBe(422);
            expect((await json(res)).key).toBe('validation');
        });
    }
});
