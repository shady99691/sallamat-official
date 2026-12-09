# BUG-05: A manual campaign can't start when the balance covers one message but not the total cost

| Field | Value |
|---|---|
| **Module** | Manual campaigns › Start campaign (إنشاء الحملة) › Wallet balance check |
| **Layer** | **Frontend** (the check runs in the browser, see notes) |
| **Severity** | High |
| **Priority** | High |
| **Environment** | dev: https://dev.sallamaat.com/manual-campaigns/create-campaign |
| **Account** | Wallet test account (Egypt / Shopify market). Message price = **50.00 EGP** |
| **Found on** | 2026-12-09 · Chromium |
| **Automated test** | `tests/specs/wallet/manual-campaigns/08-balance-one-message-many-recipients.spec.ts` |

## Description
The tester guide (UC-3 and "Golden rule 3") says that **starting a campaign needs only the price of one message, not the total cost**. The campaign starts, messages are sent while the balance allows, and the remaining messages become **مؤجلة** when the balance runs out.

The app does something else. It compares the wallet balance with the **total estimated cost** (recipients × message price). It shows **رصيد غير كافٍ** even when the balance covers several messages.

## Steps to reproduce
1. Log in with the wallet account. Real balance: **170.00 EGP**; message price **50.00 EGP**, so the balance covers 3 messages.
2. Open **الحملات اليدوية**, then **إنشاء حملة يدوية**.
3. Enter any name and click **التالي**.
4. Under **كل العملاء**, click **تحديد الكل** (10 recipients), then **التالي**.
5. Pick the template **MESSGAE**, then **التالي**.
6. On the review step, click **إنشاء الحملة**.

## Expected result
- The **تأكيد التشغيل** dialog appears. The balance (170.00) is at least one message price (50.00), so the campaign can start.
- The estimated total (500.00) is shown for information only.
- After **بدء الحملة**, messages are sent while the balance allows, and the rest become **مؤجلة**.

## Actual result
The **رصيد غير كافٍ** dialog appears instead. It shows:
- رصيد المحفظة الحالي: **170.00 ج.م**
- سعر الرسالة: **50.00 ج.م**
- التكلفة التقديرية للحملة: **500.00 ج.م**

The merchant can't start the campaign. The only options are شحن المحفظة, حفظ كمسودة or إلغاء.

## Screenshots
Review step: 10 recipients, template MESSGAE.

![review](screenshots/BUG-05-a-review-recipients.png)

"رصيد غير كافٍ" with a balance that covers 3 messages:

![insufficient](screenshots/BUG-05-b-insufficient-with-balance-for-3-messages.png)

## Notes
- **Why it is a frontend issue:** clicking **إنشاء الحملة** sends only two read requests, `GET /api/wallet/show` and `GET /api/wallet/message-price?category=utility`. The insufficient-balance dialog is then shown without calling the campaign API. So the browser decides, and the condition looks like `balance < recipients × price` instead of `balance < price`.
- **Backend:** please confirm that `POST /api/campaign` follows the same rule (it should accept the campaign when balance ≥ one message price).
- With **one** recipient and a balance exactly equal to the price (50.00), the confirm dialog appears correctly. The bug only shows with more than one recipient.
