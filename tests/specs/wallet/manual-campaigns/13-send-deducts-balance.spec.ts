import { test, expect, walletUser } from '../../../fixtures/wallet.fixture';
import { WalletPage } from '../../../pages/WalletPage';
import { WalletTransactionsPage, txListFrom } from '../../../pages/WalletTransactionsPage';
import { WalletCampaignPage } from '../../../pages/WalletCampaignPage';

// ============================================================
//  حملة يدوية – إرسال حقيقي لعميل واحد والخصم من المحفظة (UC-3 / UC-4)
//  💸 التيست ده بيصرف فلوس حقيقية: رسالة واحدة = 50.00 ج.م من رصيد المحفظة
//     ومش بيشتغل غير لو ALLOW_SPEND=1 (غير كده بيبقى Skipped)
//  Flow: أرقام محددة (+201210374619) ➜ القالب MESSGAE ➜ إنشاء الحملة ➜ بدء الحملة ➜ نستنى "مكتملة"
//  المتوقع:
//   - إجمالي الخصومات زاد 50.00 والرصيد المتاح قل 50.00 (الخصم على Sent بس)
//   - كارد واحد "خصم حملة" في السجل باسم الحملة: يدوية / رسالة واحدة / -50.00 ج.م
//   - الرصيد = إجمالي المضاف − إجمالي المخصوم
// ============================================================
test.describe('Wallet Manual Campaign – Real send', () => {

    test('a sent message deducts the message price and creates one campaign card', { tag: '@spend' }, async ({ campaigns, page }) => {
        test.skip(process.env.ALLOW_SPEND !== '1', 'Spends real wallet balance (one message price) – run with ALLOW_SPEND=1');
        test.setTimeout(process.env.CI ? 600_000 : 0);

        const before = await new WalletPage(page).open();
        const name = `Wallet Send ${Date.now()}`;
        await campaigns.manualToReview({ name, templateName: walletUser.templateName, phone: walletUser.recipientPhone });

        await campaigns.openStartDialog('manual');
        await expect(campaigns.confirmDialog).toBeVisible({ timeout: 15000 });
        const created = page.waitForResponse((r) => WalletCampaignPage.CAMPAIGN_API.test(r.url()) && r.request().method() === 'POST');
        await campaigns.confirmStartButton.click();
        expect((await created).status()).toBe(200);
        console.log(`🚀 Campaign "${name}" started`);

        // نستنى الحملة تخلص (مكتملة / فشل الارسال)
        let status = '';
        await expect.poll(async () => (status = await campaigns.getManualStatus(name)), {
            message: `Campaign "${name}" did not finish`,
            timeout: 180_000,
            intervals: [10_000],
        }).toMatch(/مكتملة|فشل/);
        console.log(`📬 Final status: ${status}`);
        expect(status, 'The single message was not sent – no deduction expected').toBe('مكتملة');

        // الخصم في المحفظة
        let after = before;
        await expect.poll(async () => {
            after = await new WalletPage(page).open();
            return Number(after.total_deductions) - Number(before.total_deductions);
        }, { message: 'Total deductions did not increase by the message price after a sent message', timeout: 60_000, intervals: [5_000] })
            .toBeCloseTo(WalletCampaignPage.MESSAGE_PRICE, 2);
        expect(Number(after.available_balance)).toBeCloseTo(Number(after.total_topups) - Number(after.total_deductions), 2);

        // كارد الحملة في السجل
        const log = new WalletTransactionsPage(page);
        await log.open();
        const found = (await txListFrom(await log.search(name))).transactions;
        await log.printCards(`Search "${name}"`);
        expect(found, 'Expected exactly one campaign deduction card').toHaveLength(1);
        expect(found[0].kind).toBe('campaign_deduction');
        expect(Number(found[0].amount)).toBeCloseTo(WalletCampaignPage.MESSAGE_PRICE, 2);
        const card = (await log.getCards())[0];
        expect(card.text).toContain(name);
        expect(card.text).toContain('يدوية');
        expect(card.amount.replace(/[\u2066-\u2069]/g, '')).toMatch(/^-2\.00 ج\.م$/);
    });
});
