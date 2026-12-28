import { expect, test, type Locator, type Page } from '@playwright/test';
import { BasePage } from './BasePage';
import { BASE_URL } from '../utils/env';

export class LoginPage extends BasePage {
    //============= variables =============
    readonly url: string;

    //============= locators ==============
    readonly emailInput: Locator;
    readonly passwordInput: Locator;
    readonly loginButton: Locator;

    /** آخر بيانات دخول اتكتبت – لإعادة المحاولة لو السيرفر رفض اللوجين مؤقتًا */
    private credentials?: { email: string; password: string };

    //============= constructor ===========
    /** baseUrl: البيئة اللي هيعمل لوجين عليها (الافتراضي BASE_URL – المحفظة بتبعت WALLET_BASE_URL) */
    constructor(page: Page, baseUrl: string = BASE_URL) {
        super(page);
        this.url = `${baseUrl}/auth?step=login`;
        this.emailInput = page.locator("//input[@id='email-input']");
        this.passwordInput = page.locator("//input[@id='password-password']");
        this.loginButton = page.getByRole('button', { name: 'تسجيل الدخول' });
    }

    //============= actions ===============
    async goto() {
        await this.page.goto(this.url, { waitUntil: 'domcontentloaded' });
    }

    async fillEmail(email: string) {
        await this.emailInput.fill(email);
    }

    async fillPassword(password: string) {
        await this.passwordInput.fill(password);
    }

    async clickLogin() {
        await this.loginButton.click();
    }

    async login(email: string, password: string) {
        this.credentials = { email, password };
        await this.fillEmail(email);
        await this.fillPassword(password);
        await this.clickLogin();
    }

    //============= assertions ============
    async expectLoginFormVisible() {
        await expect(this.emailInput).toBeVisible();
        await expect(this.passwordInput).toBeVisible();
        await expect(this.loginButton).toBeVisible();
    }

    // نجاح اللوجين = اختفاء فورم اللوجين (مش بنعتمد على شكل الـ URL)
    // الـ demo بيرفض اللوجينات الكتير ورا بعض (حوالي دقيقة) ➜ نستنى ونحاول تاني (30 ثانية وبعدها 60) قبل ما نعتبره فشل
    async expectLoggedIn() {
        for (const waitMs of [30_000, 60_000]) {
            const loggedIn = await this.emailInput.waitFor({ state: 'hidden', timeout: 15000 }).then(() => true, () => false);
            if (loggedIn || !this.credentials || this.page.isClosed()) break;

            console.log(`⏳ Login was not accepted – trying again in ${waitMs / 1000}s`);
            const info = test.info();
            if (info.timeout > 0) info.setTimeout(info.timeout + waitMs + 15_000); // وقت الانتظار مش محسوب على التيست
            await this.page.waitForTimeout(waitMs);
            await this.goto();
            // اللوجين الأولاني نجح متأخر ➜ الموقع بيحوّلنا ومفيش فورم
            const formShown = await this.emailInput.waitFor({ state: 'visible', timeout: 10000 }).then(() => true, () => false);
            if (!formShown) break;
            await this.login(this.credentials.email, this.credentials.password);
        }
        await expect(this.emailInput).toBeHidden({ timeout: 15000 });
        await expect(this.loginButton).toBeHidden({ timeout: 15000 });
    }

    async expectStillOnLogin() {
        await expect(this.page).toHaveURL(/auth/);
        await expect(this.emailInput).toBeVisible();
        await expect(this.loginButton).toBeVisible();
    }
}