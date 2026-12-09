import { test, expect } from '../../../fixtures/wallet.fixture';
import { isoDay } from '../../../utils/dates';

// ============================================================
//  سجل المعاملات – الفترة الزمنية: تاريخ في المستقبل
//  المتوقع (UC-2): تاريخ "إلى" مبيقبلش تواريخ مستقبلية ➜ بكرة مقفول في الكاليندر
//  🐞 Bug: أيام المستقبل قابلة للاختيار.
//  التيست بيقع (Failed) طول ما الـ Bug موجود، ولما يتصلح هيعدّي لوحده.
// ============================================================
test.describe('Wallet Transactions – Date range', () => {

    test('future days cannot be selected in the period calendar', { tag: '@bug' }, async ({ transactions }) => {
        test.info().annotations.push({ type: 'bug', description: 'Transactions period calendar allows future dates' });

        const tomorrow = isoDay(1);
        await transactions.openFilter('الفترة الزمنية');
        const day = transactions.calendarDay(tomorrow);
        test.skip(!(await day.isVisible()), `Tomorrow (${tomorrow}) is in the next month – not shown in this calendar view`);

        await expect(day, `Future day ${tomorrow} should be disabled`).toBeDisabled();
    });
});
