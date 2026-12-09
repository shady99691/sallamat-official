# BUG-02: The "نوع الحملة" filter is always visible in the transactions log

| Field | Value |
|---|---|
| **Module** | Wallet › Transactions log (سجل المعاملات) › Filters |
| **Layer** | **Frontend** |
| **Severity** | Low |
| **Priority** | Medium |
| **Environment** | dev: https://dev.sallamaat.com/wallet/transactions |
| **Account** | Wallet test account (Egypt / Shopify market) |
| **Found on** | 2026-12-09 · Chromium |
| **Automated test** | `tests/specs/wallet/transactions/11-campaign-type-visibility.spec.ts` |

## Description
The tester guide (UC-2) says the **نوع الحملة** filter (يدوية / تلقائية) should appear **only** when **نوع المعاملة = خصم الحملات**. In the app it is always visible, including when the type is **الكل** or **شحن المحفظة**. Campaign type means nothing for a wallet top-up.

## Steps to reproduce
1. Log in with the wallet account.
2. Open **المحفظة**, then click **عرض الكل** to open سجل المعاملات.
3. Leave **نوع المعاملة** on **الكل** and check whether **نوع الحملة** is visible.
4. Change **نوع المعاملة** to **شحن المحفظة** and check again.

## Expected result
- With **الكل** or **شحن المحفظة**, the **نوع الحملة** filter is hidden.
- With **خصم الحملات**, the filter appears.
- Switching back to **شحن المحفظة** hides it again.

## Actual result
**نوع الحملة** is always visible, both with **الكل** and with **شحن المحفظة**.

## Screenshots
Type = الكل: the campaign type filter is visible.

![type all](screenshots/BUG-02-a-type-all-campaign-filter-visible.png)

Type = شحن المحفظة: the campaign type filter is still visible.

![type top-up](screenshots/BUG-02-b-type-topup-campaign-filter-visible.png)
