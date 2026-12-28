import { test, expect } from '../../../fixtures/createForms.fixture';
import { largeImage } from '../../../utils/testFiles';

// ============================================================
//  إنشاء قالب – صورة أكبر من 5 ميجا ➜ "الملف كبير جدًا"
// ============================================================
test.describe('Create Template – Validation', () => {

    test('image above 5 MB is rejected', async ({ templateForm, blockedWrites }) => {
        await templateForm.activateToggle();
        await templateForm.selectAttachmentType('image');
        await templateForm.fileInput.setInputFiles(largeImage(6));

        await expect(templateForm.page.getByText(/الملف كبير جدًا. الحد الأقصى للحجم هو 5/)).toBeVisible();
        expect(blockedWrites, 'الفورم اتبعت رغم إن البيانات غلط').toEqual([]);
    });
});
