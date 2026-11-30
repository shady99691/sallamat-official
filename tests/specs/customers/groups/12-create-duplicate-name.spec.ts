import { test, expect } from '../../../fixtures/customerGroups.fixture';
import { groupsFrom } from '../../../pages/CustomerGroupsPage';

// ============================================================
//  المجموعات – إنشاء مجموعة باسم موجود قبل كده
//  الـ API بيرفض (422) ➜ رسالة خطأ "اسم الجروب مستخدم بالفعل" فوق،
//  والنافذة بتفضل مفتوحة ومفيش مجموعة مكررة بتتعمل.
// ============================================================
test.describe('Customer Groups – Create', () => {

    test('creating a group with an existing name is rejected', async ({ groupsList, group }) => {
        const res = await groupsList.createGroup(group.name);
        expect(res.status()).toBe(422);

        await expect(groupsList.errorMessage).toHaveText('اسم الجروب مستخدم بالفعل', { timeout: 10000 });

        // النافذة لسه مفتوحة بنفس الاسم
        await expect(groupsList.createDialog).toBeVisible();
        await expect(groupsList.nameInput).toHaveValue(group.name);
        await groupsList.cancelButton.click();
        await expect(groupsList.createDialog).toBeHidden();

        // مجموعة واحدة بس بالاسم ده
        const search = await groupsList.search(group.name);
        expect((await groupsFrom(search)).map((g) => g.name)).toEqual([group.name]);
        await expect(groupsList.row(group.name)).toHaveCount(1, { timeout: 15000 });
    });
});
