import { test, expect } from '../../../fixtures/createForms.fixture';
import { textFile } from '../../../utils/testFiles';

// ============================================================
//  إنشاء قالب – ملف txt مكان فيديو ➜ "نوع الملف غير مدعوم"
// ============================================================
test.describe('Create Template – Validation', () => {

    test('video header rejects an unsupported file type', async ({ templateForm, blockedWrites }) => {
        await templateForm.activateToggle();
        await templateForm.selectAttachmentType('video');
        await templateForm.fileInput.setInputFiles(textFile());

        await expect(templateForm.page.getByText('نوع الملف غير مدعوم')).toBeVisible();
        expect(blockedWrites, 'الفورم اتبعت رغم إن البيانات غلط').toEqual([]);
    });
});
