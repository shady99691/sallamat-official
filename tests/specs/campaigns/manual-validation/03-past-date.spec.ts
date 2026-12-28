import { test, expect } from '../../../fixtures/createForms.fixture';

// ============================================================
//  حملة يدوية – موعد إرسال في الماضي ➜ الأيام مقفولة
// ============================================================
test.describe('Manual Campaign – Validation', () => {

    test('past days cannot be selected as the send date', async ({ manualForm }) => {
        await manualForm.publishDateInput.click();
        const yesterday = new Date();
        yesterday.setDate(yesterday.getDate() - 1);
        const day = (d: Date) => manualForm.page.locator(`button[data-day="${d.getMonth() + 1}/${d.getDate()}/${d.getFullYear()}"]`);

        // أول يوم في الشهر: امبارح ممكن يكون في الشهر اللي فات بس بيفضل ظاهر أو نرجع شهر
        if (!(await day(yesterday).isVisible())) await manualForm.page.locator('button.rdp-button_previous').click();
        await expect(day(yesterday)).toBeDisabled();
    });
});
