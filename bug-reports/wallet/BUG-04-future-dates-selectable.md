# BUG-04: Future dates can be selected in the transactions date range

| Field | Value |
|---|---|
| **Module** | Wallet › Transactions log (سجل المعاملات) › Date range (الفترة الزمنية) |
| **Layer** | **Frontend** (calendar component) |
| **Severity** | Low |
| **Priority** | Medium |
| **Environment** | dev: https://dev.sallamaat.com/wallet/transactions |
| **Account** | Wallet test account (Egypt / Shopify market) |
| **Found on** | 2026-12-09 · Chromium |
| **Automated test** | `tests/specs/wallet/transactions/17-future-date-disabled.spec.ts` |

## Description
The tester guide (UC-2) says the **to** date of the period filter must not accept future dates. In the calendar, days after today are enabled and can be selected. Transactions can't exist in the future, so the merchant can build a range that can never match anything.

## Steps to reproduce
1. Log in with the wallet account.
2. Open **المحفظة**, then **عرض الكل** to open سجل المعاملات.
3. Click **الفترة الزمنية** to open the calendar.
4. Look at tomorrow's date (on 2026-12-09, that is **10 December 2026**) and click it.

## Expected result
- Every day after today is disabled (greyed out and not clickable).
- Clicking tomorrow does nothing.

## Actual result
- Tomorrow and every later day are enabled.
- Clicking **10 December 2026** selects it.

## Screenshots
Tomorrow (10) is enabled:

![tomorrow enabled](screenshots/BUG-04-a-tomorrow-enabled.png)

Tomorrow selected:

![tomorrow selected](screenshots/BUG-04-b-tomorrow-selected.png)
