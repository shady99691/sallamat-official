import { test, expect } from '../../../fixtures/wallet.fixture';

// ============================================================
//  المحفظة – الكروت التلاتة (UC-1 خطوة 1)
//  المتوقع: الرصيد المتاح / إجمالي المبالغ المضافة / إجمالي المبالغ المخصومة
//           ظاهرين وأرقامهم = /api/wallet/show بالظبط (جنيه ورقمين عشريين)
// ============================================================
test.describe('Wallet – Summary cards', () => {

    test('the three cards match the wallet API', { tag: '@smoke' }, async ({ wallet }) => {
        const info = wallet.info!;

        expect(await wallet.getCardAmount('الرصيد المتاح')).toBe(Number(info.available_balance));
        expect(await wallet.getCardAmount('إجمالي المبالغ المضافة')).toBe(Number(info.total_topups));
        expect(await wallet.getCardAmount('إجمالي المبالغ المخصومة')).toBe(Number(info.total_deductions));

        // العملة جنيه مصري ورقمين بعد العلامة
        for (const label of ['الرصيد المتاح', 'إجمالي المبالغ المضافة', 'إجمالي المبالغ المخصومة'] as const) {
            await expect(wallet.cardValue(label)).toContainText(/\d+\.\d{2}.*ج\.م/);
        }
        expect(info.currency).toBe('EGP');
        await wallet.printSummary('Wallet cards');
    });
});
