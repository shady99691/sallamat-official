import { test, expect } from '../../../fixtures/customerGroups.fixture';
import { groupsFrom } from '../../../pages/CustomerGroupsPage';

// ============================================================
//  المجموعات – البحث بنص فيه مسافة
//  🐞 Bug: أي بحث فيه مسافة بيرجّع [] حتى لو المجموعة موجودة
//     (مثلًا "Auto Group" أو "000 4") – كلمة واحدة بس بتشتغل.
//  التيست بيقع (Failed) طول ما الـ Bug موجود، ولما يتصلح هيعدّي لوحده.
// ============================================================
test.describe('Customer Groups – Search', () => {

    test('search by a group name that contains a space finds the group', { tag: '@bug' }, async ({ groupsList }) => {
        test.info().annotations.push({ type: 'bug', description: 'Groups search returns no results when the text contains a space' });

        const name = `Auto Group ${Date.now()}`;
        expect((await groupsList.createGroup(name)).status()).toBe(200);
        await expect(groupsList.createDialog).toBeHidden({ timeout: 10000 });

        const res = await groupsList.search(name);
        expect(res.status()).toBe(200);
        expect((await groupsFrom(res)).map((g) => g.name)).toEqual([name]);
        await expect(groupsList.row(name)).toBeVisible({ timeout: 15000 });
    });
});
