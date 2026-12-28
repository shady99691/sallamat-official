# BUG-06: Pending top-ups have one name in the status filter and another on the card

| Field | Value |
|---|---|
| **Module** | Wallet › Transactions log (سجل المعاملات) › Status filter (تصفية الحالة) |
| **Layer** | **Frontend** (text only) |
| **Severity** | Low (cosmetic) |
| **Priority** | Low |
| **Environment** | dev: https://dev.sallamaat.com/wallet/transactions |
| **Account** | Wallet test account (Egypt / Shopify market) |
| **Found on** | 2026-12-28 · Chromium |
| **Automated test** | `tests/specs/wallet/transactions/14-filter-status-pending.spec.ts` |

## Description
The same status (`pending` in the API) is called **قيد المراجعة** in the filter and **قيد المعالجة** on the transaction card. A merchant who filters by one name sees only cards with the other name.

## Steps to reproduce
1. Log in with a wallet account that has a top-up that isn't paid yet.
2. Open **المحفظة**, then **عرض الكل** to open سجل المعاملات.
3. Set **نوع المعاملة** to **شحن المحفظة**.
4. Set **تصفية الحالة** to **قيد المراجعة**.
5. Look at the status on the cards.

## Expected result
The filter and the cards use the same name for the status.

## Actual result
The filter shows **قيد المراجعة**, and every card shows **قيد المعالجة**.

## Screenshots
![different names in the filter and on the cards](screenshots/BUG-06-pending-label-mismatch.png)

## Notes
- The filter itself works: `filter[status]=pending` returns only pending top-ups, and they aren't counted in إجمالي الشحن.
- **Product can decide** which name is right. The automated test expects **قيد المراجعة** and will be updated if the other name is chosen.
