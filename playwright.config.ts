import { defineConfig, devices } from '@playwright/test';
import { execSync } from 'child_process';
import { installArabicTerminalFix } from './tests/utils/arabicTerminal';

/**
 * العربي في التيرمنال (Windows): الـ console بيشتغل بـ code page قديم فالحروف العربي بتظهر ????.
 * بنحوّله لـ UTF-8 (65001) مرة واحدة هنا عشان يتطبق على المشروع كله (كل الـ specs والـ logs والـ console.table).
 * الـ workers بتورّث نفس الـ console فمفيش حاجة تانية مطلوبة.
 */
if (process.platform === 'win32') {
  try { execSync('chcp 65001', { stdio: 'ignore' }); } catch { /* مش مشكلة لو فشل */ }
}
process.stdout.setDefaultEncoding?.('utf8');
process.stderr.setDefaultEncoding?.('utf8');

/**
 * العربي بيتعرض مقطّع ومعكوس في تيرمنال VS Code ➜ بنوصّل الحروف ونعكس الاتجاه قبل الطباعة.
 * بيتعمل في الـ process الرئيسي بس (هو اللي بيطبع كل حاجة في التيرمنال، حتى logs الـ workers).
 * الـ HTML report بيفضل بالعربي الأصلي. ARABIC_RAW=1 ➜ يطفيه.
 */
if (!process.env.TEST_WORKER_INDEX) installArabicTerminalFix();

/**
 * Read environment variables from file.
 * https://github.com/motdotla/dotenv
 */
// import dotenv from 'dotenv';
// import path from 'path';
// dotenv.config({ path: path.resolve(__dirname, '.env') });

/** HEADLESS=1 أو CI ➜ من غير ما البراوزر يظهر */
const isHeadless = !!process.env.CI || process.env.HEADLESS === '1';

/**
 * Cross-browser (اختياري): CROSS_BROWSER=1 ➜ بيضيف firefox و webkit (Safari) لنفس تستات الـ UI.
 * مقفول افتراضيًا عشان الرن العادي يفضل Chromium بس (كل براوزر زيادة = لوجين ورن كامل تاني على نفس الأكونت).
 *   npm run test:cross-browser -- tests/specs/customers
 */
// --project=firefox / --project=webkit ➜ يتفعّل لوحده (والـ env بيتورّث للـ workers فبيشوفوا نفس المشاريع)
if (process.argv.some((a) => /^(--project=)?(firefox|webkit)$/.test(a))) process.env.CROSS_BROWSER = '1';
const crossBrowser = process.env.CROSS_BROWSER === '1';
const uiIgnore = ['api/**', '**/*.api.spec.ts'];
const fullHd = { width: 1920, height: 1080 };

/**
 * فول اسكرين: viewport: null مش بيشتغل مع deviceScaleFactor (Playwright بيرمي error)،
 * فبناخد إعدادات Desktop Chrome من غير viewport و deviceScaleFactor.
 */
const { viewport: _vp, deviceScaleFactor: _dsf, ...chromeWithoutViewport } = devices['Desktop Chrome'];

/**
 * See https://playwright.dev/docs/test-configuration.
 */
export default defineConfig({
  /* كل التستات جوه tests/specs/<feature> */
  testDir: './tests/specs',
  /* Run tests in files in parallel */
  fullyParallel: true,
  /* Fail the build on CI if you accidentally left test.only in the source code. */
  forbidOnly: !!process.env.CI,
  /* Retry on CI only */
  retries: process.env.CI ? 2 : 0,
  /* worker واحد افتراضيًا (محلي و CI): الأكونت مشترك، وفيه تستات بتغيّر الباسوورد والإعدادات. للتوازي: --workers=N */
  workers: 1,
  /* Reporter to use. See https://playwright.dev/docs/test-reporters */
  /* list = يطبع الـ console.log (الـ APIs) في التيرمنال، html = التقرير */
  /* الريبورت بيتعمل بعد كل رن (نجاح أو فشل) ويفتح لوحده في playwright-report/index.html */
  reporter: [
    ['list'],
    ['html', { outputFolder: 'playwright-report', open: process.env.CI ? 'never' : 'always' }],
    /* تسجيل البجز في bug-reports/runs (BUG_REPORT=1 بس ➜ npm run test:all) */
    ['./tests/utils/bugReporter.ts'],
    /* في آخر كل رن: تنضيف الداتا اللي التستات عملتها (CLEANUP=0 ➜ يطفيه، CLEANUP_DRY_RUN=1 ➜ يطبع بس) */
    ['./tests/utils/cleanupReporter.ts'],
    /* على GitHub Actions بس: github ➜ التست اللي وقع بيظهر على سطره في الكود، json ➜ ملخص الرن (.github/scripts/test-summary.js) */
    ...(process.env.GITHUB_ACTIONS
      ? ([['github'], ['json', { outputFile: 'ci-results/results.json' }]] as const)
      : []),
  ],
  /* Shared settings for all the projects below. See https://playwright.dev/docs/api/class-testoptions. */
  use: {
    /* Base URL to use in actions like `await page.goto('')`. */
    // baseURL: 'http://localhost:3000',

    /* البراوزر يفضل مفتوح ومرئي أثناء الرن */
    /* HEADLESS=1 أو CI ➜ من غير ما البراوزر يظهر */
    headless: isHeadless,

    /* لو التيست فشل: سكرين شوت + فيديو + trace بيتحفظوا ويظهروا في الريبورت */
    screenshot: 'only-on-failure',
    video: 'retain-on-failure',
    trace: 'retain-on-failure',
  },

  /* Configure projects for major browsers */
  projects: [
    /**
     * API tests (tests/specs/api + أي *.api.spec.ts) – بتكلم الـ backend مباشرة من غير براوزر.
     * worker واحد: specs القوالب والمجموعات بتعدّ وتمسح من نفس الداتا المشتركة، فالتوازي بيبوّظ نتايج بعض.
     *   npx playwright test --project=api
     */
    {
      name: 'api',
      testMatch: ['api/**/*.spec.ts', '**/*.api.spec.ts'],
      workers: 1,
    },
    {
      name: 'chromium',
      testIgnore: uiIgnore,
      use: isHeadless
        ? /* headless (CI) ➜ مفيش شاشة تتكبّر، فبنثبّت مقاس Full HD */
          { ...devices['Desktop Chrome'], viewport: fullHd }
        : /* البراوزر يفتح فول اسكرين (maximized) والصفحة تاخد مقاس الشاشة كلها */
          {
            ...chromeWithoutViewport,
            viewport: null,
            launchOptions: { args: ['--start-maximized'] },
          },
    },

    /* Cross-browser (CROSS_BROWSER=1 بس) – نفس تستات الـ UI بمقاس Full HD ثابت */
    ...(crossBrowser
      ? [
          { name: 'firefox', testIgnore: uiIgnore, use: { ...devices['Desktop Firefox'], viewport: fullHd } },
          { name: 'webkit', testIgnore: uiIgnore, use: { ...devices['Desktop Safari'], viewport: fullHd } },
        ]
      : []),

    /* Test against mobile viewports. */
    // {
    //   name: 'Mobile Chrome',
    //   use: { ...devices['Pixel 5'] },
    // },
    // {
    //   name: 'Mobile Safari',
    //   use: { ...devices['iPhone 12'] },
    // },

    /* Test against branded browsers. */
    // {
    //   name: 'Microsoft Edge',
    //   use: { ...devices['Desktop Edge'], channel: 'msedge' },
    // },
    // {
    //   name: 'Google Chrome',
    //   use: { ...devices['Desktop Chrome'], channel: 'chrome' },
    // },
  ],

  /* Run your local dev server before starting the tests */
  // webServer: {
  //   command: 'npm run start',
  //   url: 'http://localhost:3000',
  //   reuseExistingServer: !process.env.CI,
  // },
});
