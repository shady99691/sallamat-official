# BUG-03: The empty-period message doesn't match the documented text

| Field | Value |
|---|---|
| **Module** | Wallet › Transactions log (سجل المعاملات) › Date range (الفترة الزمنية) |
| **Layer** | **Frontend** (text only) |
| **Severity** | Low (cosmetic) |
| **Priority** | Low |
| **Environment** | dev: https://dev.sallamaat.com/wallet/transactions |
| **Account** | Wallet test account (Egypt / Shopify market) |
| **Found on** | 2026-12-09 · Chromium |
| **Automated test** | `tests/specs/wallet/transactions/16-date-range-empty.spec.ts` |

## Description
The tester guide (UC-2 A1) defines two different empty states:

| Case | Documented text |
|---|---|
| A selected period with no transactions | **لا توجد معاملات مسجلة** |
| A search or filter with no results | **لا توجد نتائج مطابقة** |

For an empty period, the app shows a different text from the one in the guide. The totals do show 0.00, which is correct.

## Steps to reproduce
1. Log in with the wallet account.
2. Open **المحفظة**, then **عرض الكل** to open سجل المعاملات.
3. Open **الفترة الزمنية** and pick a range with no transactions (for example **2026-11-02 to 2026-11-03**).
4. Look at the empty state.

## Expected result
- إجمالي الشحن = 0.00 and إجمالي الخصومات = 0.00.
- The page shows **"لا توجد معاملات مسجلة"**.

## Actual result
- The totals are 0.00 (correct).
- The page shows **"لا توجد معاملات خلال الفترة المحددة"** with "يبدو أنه لا يوجد محتوى للعرض في الوقت الحالي".
- On the **demo** environment the same case showed **"لا توجد نتائج مطابقة"**, which is the search/filter text.

## Screenshots
![empty period text](screenshots/BUG-03-empty-period-wrong-text.png)

## Notes
The dev wording is understandable. **Product can decide**: either update the guide to the new text, or change the UI to "لا توجد معاملات مسجلة". Whichever text is chosen, the automated test will be updated to match.
