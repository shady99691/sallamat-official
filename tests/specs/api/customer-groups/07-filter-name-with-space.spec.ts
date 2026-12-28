import { test, expect, json } from '../../../fixtures/api.fixture';

// ============================================================
//  API – مجموعات العملاء: GET /customer-groups?filter[name]=…
//  البحث باسم المجموعة كامل (فيه مسافات) ➜ المجموعة بتظهر
// ============================================================
test.describe('API – Customer groups @api', () => {

    test('filter groups by a name that contains a space', async ({ api, tempGroup }) => {
        const res = await api.get('/customer-groups', { params: { 'filter[name]': tempGroup.name } });
        expect(res.status()).toBe(200);

        const names: string[] = (await json(res)).data.data.map((g: { name: string }) => g.name);
        expect(names, `"${tempGroup.name}" not found when filtering by its full name`).toContain(tempGroup.name);
    });
});
