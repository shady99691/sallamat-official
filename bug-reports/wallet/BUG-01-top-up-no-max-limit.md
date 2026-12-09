# BUG-01: Wallet top-up accepts any amount (no maximum limit)

| Field | Value |
|---|---|
| **Module** | Wallet › Top-up (شحن المحفظة) |
| **Layer** | **Frontend** (backend validation not verified, see notes) |
| **Severity** | High |
| **Priority** | High |
| **Environment** | dev: https://dev.sallamaat.com/wallet/top-up |
| **Account** | Wallet test account (Egypt / Shopify market) |
| **Found on** | 2026-12-09 · Chromium |
| **Automated test** | `tests/specs/wallet/top-up/07-above-max-amount.spec.ts` |

## Description
The top-up page has no upper limit on the amount. If you enter **999,999,999 EGP**, the page shows no validation message. The summary updates to 999,999,999.00, and **"متابعة للدفع"** stays enabled, so the merchant can start a payment for that amount.

The tester guide (UC-1) requires the amount to be checked against the allowed top-up range, with the message:
"يرجى إدخال مبلغ صحيح ضمن حدود الشحن المسموح بها: (X) و(X) جنيه مصري."

## Steps to reproduce
1. Log in with the wallet account.
2. Open **المحفظة**, then click **شحن المحفظة**.
3. In **مبلغ الشحن**, type `999999999`.
4. Look at the summary and the **متابعة للدفع** button.

## Expected result
- The amount is rejected, and the page shows "يرجى إدخال مبلغ صحيح ضمن حدود الشحن المسموح بها: (X) و(X) جنيه مصري.", with the real minimum and maximum.
- **متابعة للدفع** is disabled.

## Actual result
- No validation message appears.
- The summary shows مبلغ الشحن = 999,999,999.00 and الرصيد المضاف = 999,999,999.00 ج.م.
- **متابعة للدفع** is enabled, so a payment can be started.

## Screenshots
![999,999,999 accepted](screenshots/BUG-01-top-up-999999999-accepted.png)

## Notes
- The PDF doesn't give the actual min/max values. **Product needs to confirm the limits.**
- The validation message already exists in the app (UC-1), but it is never triggered by a large amount.
- To avoid creating a real ~1B EGP Shopify charge, the test did not submit the payment. **Backend:** please confirm that `POST /api/wallet/top-up` also rejects out-of-range amounts. Right now nothing in the UI stops this request.
