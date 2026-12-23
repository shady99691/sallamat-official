import { test, expect } from '@playwright/test';
import fs from 'fs';
import path from 'path';
import { LoginPage } from '../../pages/LoginPage';
import { CustomersPage } from '../../pages/CustomersPage';
import { CustomersListPage, type Customer, customersFrom, normalizeArabic } from '../../pages/CustomersListPage';
import { fillCustomersTemplate, generateCustomers, GENDERS } from '../../utils/excelHelper';
import testData from '../../testdata/testdata.json';

// عدد العملاء في الملف (الافتراضي 20 = 10 ذكر + 10 انثي). للتغيير: $env:CUSTOMERS_COUNT="50"
const COUNT = Math.min(Math.max(Number(process.env.CUSTOMERS_COUNT) || 20, 2), 200);

// ============================================================
//  رفع بيانات العملاء يدويًا (Excel)
//  Flow: تسجيل دخول ➜ العملاء ➜ رفع البيانات يدويًا ➜ اضغط للتنزيل ➜
//        ملى الملف بالداتا ➜ رفع الملف ➜ تأكيد ➜ التأكد إن العملاء ظهروا
// ============================================================
test.describe('Customers – Manual Excel Upload', () => {

    let loginPage: LoginPage;
    let customersPage: CustomersPage;

    test.beforeEach(async ({ page }) => {
        // بدون timeout على الجهاز عشان البراوزر يفضل مفتوح بعد الرن – في الـ CI: 3 دقايق
        test.setTimeout(process.env.CI ? 180_000 : 0);

        loginPage = new LoginPage(page);
        customersPage = new CustomersPage(page);

        // طباعة الـ APIs في التيرمنال – الداتا اللي التيست عملها بس:
        // تحميل القالب ➜ رفع الملف ➜ العملاء الجدد بس من قائمة العملاء
        customersPage.enableApiLogging();

        await loginPage.goto();
        await loginPage.login(testData.validUser.email, testData.validUser.password);
        await loginPage.expectLoggedIn();
    });

    // البراوزر يفضل مفتوح بعد الرن (نجح أو فشل) لحد ما تضغط Resume في الـ Inspector
    test.afterEach(async ({ page }) => {
        if (!process.env.CI && process.env.NO_PAUSE !== '1') await page.pause();
    });

    test('Upload customers Excel file successfully', async ({ page }, testInfo) => {
        // 1) العملاء ➜ رفع البيانات يدويًا
        await customersPage.openCustomers();
        await customersPage.clickManualUpload();

        // 2) اضغط للتنزيل ➜ ملف الإكسل الفاضي
        fs.mkdirSync(testInfo.outputDir, { recursive: true });
        const templatePath = await customersPage.downloadTemplate(testInfo.outputDir);

        // 3) ملى الملف بالداتا: نصهم ذكر ونصهم انثي
        const stamp = Date.now().toString().slice(-6);
        const customers = generateCustomers(COUNT, stamp);
        const filledPath = path.join(testInfo.outputDir, `customers-filled-${Date.now()}.xlsx`);
        const { headers, rows } = await fillCustomersTemplate(templatePath, filledPath, customers);

        console.log('\n📄 Excel headers:', headers);
        const males = customers.filter((c) => c.gender === GENDERS[0]).length;
        const spellings = [...new Set(customers.filter((c) => c.gender !== GENDERS[0]).map((c) => c.gender))];
        console.log(`📝 Data written to Excel: ${customers.length} customers (ذكر ${males} · انثي ${customers.length - males}: ${spellings.join(' / ')})`);
        console.table(rows);

        // 4) رفع الملف ➜ تأكيد
        await customersPage.uploadFile(filledPath);
        await customersPage.confirm();

        // 5) البحث بالـ stamp ➜ عملاء الرن ده بس. الجدول بيعرض 15 في الصفحة،
        //    فالعدد الكلي من الـ API والنوع بيتشيك على اللي رجعوا
        //    السيستم ممكن ياخد وقت يعالج الملف ➜ بنفتح الصفحة ونبحث تاني لحد ما كلهم يظهروا (90 ثانية)
        const list = new CustomersListPage(page);
        let found: Customer[] = [];
        await expect.poll(async () => {
            await list.open();
            const res = await list.search(stamp);
            expect(res.status()).toBe(200);
            const body = await res.json();
            found = await customersFrom(res);
            const total = Number(body?.data?.pagination?.total_items ?? found.length);
            console.log(`⏳ Uploaded customers found: ${total} / ${customers.length}`);
            return total;
        }, {
            message: `Uploaded customers (${stamp}) did not all appear in search within 90s`,
            timeout: 90_000,
            intervals: [2_000, 5_000, 10_000],
        }).toBe(customers.length);

        expect(found.length, 'No uploaded customer found by search').toBeGreaterThan(0);
        // الـ API بيرجّع first_name / last_name ➜ بنطابق بالإيميل (فريد وفيه الـ stamp والنوع)
        // أي بنت مهما كان شكل كتابة النوع في الإكسل ➜ المتوقع تتحفظ "انثي"
        const expected = new Map(customers.map((c) => [c.email.toLowerCase(), c.gender === GENDERS[0] ? GENDERS[0] : GENDERS[1]]));
        for (const c of found) {
            const email = (c.email ?? '').toLowerCase();
            expect(expected.has(email), `Unexpected customer #${c.id} (${email})`).toBe(true);
            const written = customers.find((x) => x.email.toLowerCase() === email)?.gender;
            expect(normalizeArabic(c.gender ?? ''), `Gender of ${email} (written in Excel as "${written}")`).toBe(normalizeArabic(expected.get(email)!));
        }
        await list.printTable(`Uploaded customers (${stamp})`);
    });
});
