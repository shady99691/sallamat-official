import { test, expect } from '../../../fixtures/createForms.fixture';
import { largeVideo } from '../../../utils/testFiles';

// ============================================================
//  إنشاء قالب – فيديو أكبر من 16 ميجا ➜ "الملف كبير جدًا"
// ============================================================
test.describe('Create Template – Validation', () => {

    test('video above 16 MB is rejected', async ({ templateForm, blockedWrites }) => {
        await templateForm.activateToggle();
        await templateForm.selectAttachmentType('video');
        await templateForm.fileInput.setInputFiles(largeVideo(17));

        await expect(templateForm.page.getByText(/الملف كبير جدًا. الحد الأقصى للحجم هو 16/)).toBeVisible();
        expect(blockedWrites, 'الفورم اتبعت رغم إن البيانات غلط').toEqual([]);
    });
});
