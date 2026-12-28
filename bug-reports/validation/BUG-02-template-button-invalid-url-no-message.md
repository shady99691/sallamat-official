# BUG-02: A template link button with an empty or invalid URL blocks submit without any message

| Field | Value |
|---|---|
| **Module** | Templates (القوالب) › Create template › Buttons (الأزرار) |
| **Layer** | **Frontend** |
| **Severity** | Medium |
| **Priority** | Medium |
| **Environment** | demo: https://demo.sallamaat.com/templates/create-template (API: https://api.demo.sallamaat.com) |
| **Account** | Demo test account (pro plan) |
| **Found on** | 2026-12-28 · Chromium |
| **Automated test** | `tests/specs/templates/create-validation/16-button-invalid-url.spec.ts` |

## Description
If a **رابط** button has an empty or invalid **قيمة الزر**, clicking **إرسال للمراجعة** does nothing visible. The user can't tell why the template isn't sent.

## Steps to reproduce
1. Log in with the demo account.
2. Create a new template and fill **اسم القالب** and **نص الرسالة**.
3. Click **+ إضافة زر** and keep the type **رابط**.
4. Fill **نص الزر**.
5. Leave **قيمة الزر** empty, or type `not a url`.
6. Click **إرسال للمراجعة**.

## Expected result
**قيمة الزر** is marked as invalid with a message that asks for a valid link.

## Actual result
No field error, no toast and no request. With a valid URL (`https://example.com`), the same form is sent.

## Screenshots
![no error on the button value](screenshots/BUG-02-button-url-no-error.png)

## Notes
- **Backend checked:** `POST /api/message-templates` rejects both cases with 422 (`tests/specs/api/message-templates/29-create-button-invalid-url.spec.ts`). An empty value returns "قيمة الزر مطلوبة لهذا النوع.", but `not a url` returns Meta's raw English error: `(#100) Param components[1]['buttons'][0]['url'] is not a valid URI.`
- Related: when **نص الزر** is empty, the message says "نص الزر يجب ألا يتجاوز 25 حرفًا" (too long) instead of saying that the text is required.
