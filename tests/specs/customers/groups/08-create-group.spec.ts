import { test, expect } from '../../../fixtures/customerGroups.fixture';
import { groupsFrom, todayRiyadh, uniqueGroupName } from '../../../pages/CustomerGroupsPage';

// ============================================================
//  المجموعات – إنشاء مجموعة جديدة
//  إنشاء مجموعة جديدة ➜ "إنشاء جمهور" ➜ اسم الجمهور ➜ حفظ
//  الـ API: POST /api/customer-groups {"name": "..."}
//  المجموعة بتتحذف بعد التيست (الـ fixture)
// ============================================================
test.describe('Customer Groups – Create', () => {

    test('create a new group adds it to the top of the list', async ({ groupsList }) => {
        const name = uniqueGroupName();

        const refreshed = groupsList.waitForListApi();
        const res = await groupsList.createGroup(name);
        expect(res.status()).toBe(200);
        expect(res.request().postDataJSON()).toEqual({ name });
        expect((await res.json())?.data?.name).toBe(name);

        await expect(groupsList.createDialog).toBeHidden({ timeout: 10000 });

        // القائمة بتتحدث لوحدها ➜ المجموعة الجديدة أول واحدة، 0 عملاء، تاريخ النهارده
        const [first] = await groupsFrom(await refreshed);
        expect(first.name).toBe(name);
        expect(first.count_customers).toBe(0);
        expect(first.created_at).toBe(todayRiyadh());

        await expect.poll(async () => (await groupsList.getNames())[0]).toBe(name);
        expect(await groupsList.getCount(name)).toBe('0');
        await groupsList.printTable(`After creating "${name}"`);
    });
});
