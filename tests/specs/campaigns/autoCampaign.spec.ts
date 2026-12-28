import { test, expect } from '@playwright/test';
import { LoginPage } from '../../pages/LoginPage';
import { AutoCampaignPage } from '../../pages/AutoCampaignPage';
import testData from '../../testdata/testdata.json';

// ============================================================
//  إنشاء حملة تلقائية
//  Flow: تسجيل دخول ➜ الحملات التلقائية ➜ إنشاء حملة تلقائية ➜ الاسم ➜ الوصف ➜
//        العنصر (p) ➜ قالب معتمد عشوائي + الشيك بوكس ➜ التالي ➜ تفعيل الحملة
// ============================================================
test.describe('Auto Campaign', () => {

    let loginPage: LoginPage;
    let autoCampaignPage: AutoCampaignPage;

    test.beforeEach(async ({ page }) => {
        // بدون timeout على الجهاز عشان البراوزر يفضل مفتوح بعد الرن – في الـ CI: 3 دقايق
        test.setTimeout(process.env.CI || process.env.NO_PAUSE === '1' ? 180_000 : 0);

        loginPage = new LoginPage(page);
        autoCampaignPage = new AutoCampaignPage(page);

        // طباعة الـ APIs في التيرمنال – الداتا اللي التيست عملها بس (الأكشن + العناصر الجديدة)
        autoCampaignPage.enableApiLogging();
        // أو بفلتر: autoCampaignPage.enableApiLogging({ urlFilter: /campaign/i });

        await loginPage.goto();
        await loginPage.login(testData.validUser.email, testData.validUser.password);
        await loginPage.expectLoggedIn();
    });

    // البراوزر يفضل مفتوح بعد الرن (نجح أو فشل) لحد ما تضغط Resume في الـ Inspector
    // (على الجهاز بس – في الـ CI مفيش pause)
    test.afterEach(async ({ page }) => {
        if (!process.env.CI && process.env.NO_PAUSE !== '1') await page.pause();
    });

    test('Create auto campaign successfully', async () => {
        const result = await autoCampaignPage.createAutoCampaign({
            description: 'Automated auto-campaign description',
            // من غير templateName ➜ بيختار قالب عشوائي حالته "معتمد"
        });

        console.log('📋 Campaign data:', JSON.stringify(result, null, 2));
        expect(result.templateName).not.toBe('');

        // الحملة اتعملت في الليست
        await autoCampaignPage.openAutoCampaigns();
        await expect(autoCampaignPage.page.locator('tr', { hasText: result.name }).first()).toBeVisible({ timeout: 15000 });

        // Cleanup: نوقف الحملة عشان الحدث يرجع متاح للرن الجاي (كل حدث = حملة نشطة واحدة)
        await autoCampaignPage.stopCampaign(result.name);
    });
});
