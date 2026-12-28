import { test, expect } from '../../../fixtures/createForms.fixture';
import { textFile } from '../../../utils/testFiles';

// ============================================================
//  إنشاء قالب – ملف txt مكان صورة ➜ "نوع الملف غير مدعوم"
// ============================================================
test.describe('Create Template – Validation', () => {

    test('image header rejects an unsupported file type', async ({ templateForm, blockedWrites }) => {
        await templateForm.activateToggle();
        await templateForm.selectAttachmentType('image');
        await templateForm.fileInput.setInputFiles(textFile());

        await expect(templateForm.page.getByText('نوع الملف غير مدعوم')).toBeVisible();
        expect(blockedWrites, 'الفورم اتبعت رغم إن البيانات غلط').toEqual([]);
    });
});
