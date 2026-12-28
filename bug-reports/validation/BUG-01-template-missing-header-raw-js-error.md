# BUG-01: A template header without text or a file shows a raw JavaScript error

| Field | Value |
|---|---|
| **Module** | Templates (القوالب) › Create template |
| **Layer** | **Frontend** |
| **Severity** | Medium |
| **Priority** | High |
| **Environment** | demo: https://demo.sallamaat.com/templates/create-template (API: https://api.demo.sallamaat.com) |
| **Account** | Demo test account (pro plan) |
| **Found on** | 2026-12-28 · Chromium |
| **Automated test** | `tests/specs/templates/create-validation/04-empty-header.spec.ts`<br>`tests/specs/templates/create-validation/05-image-missing.spec.ts`<br>`tests/specs/templates/create-validation/06-video-missing.spec.ts`<br>`tests/specs/templates/create-validation/07-file-missing.spec.ts` |

## Description
When **إضافة Header** is on and the header is left empty, clicking **إرسال للمراجعة** shows an English JavaScript error instead of saying which field is missing. It happens with all four header types: نص, صورة, فيديو and ملف.

## Steps to reproduce
1. Log in with the demo account.
2. Open **القوالب** and create a new template.
3. Fill **اسم القالب** and **نص الرسالة**.
4. Turn on **إضافة Header** and choose **صورة** (or نص / فيديو / ملف).
5. Don't upload a file (or type header text), then click **إرسال للمراجعة**.

## Expected result
The header field is marked as invalid with a clear Arabic message, in the same way as "يرجى إدخال اسم القالب".

## Actual result
A toast shows `Cannot read properties of undefined (reading 'toLowerCase')`. No field is marked, and no request is sent.

## Screenshots
![raw JavaScript error in the toast](screenshots/BUG-01-raw-js-error-missing-header.png)

## Notes
- The screenshot shows the صورة case. The automated tests cover all four types.
- The error comes from the page itself, because no request reaches the API.
- **Backend checked:** `POST /api/message-templates` rejects all four cases with 422 and an Arabic message, so only the page needs a fix (`tests/specs/api/message-templates/27-create-empty-header-text.spec.ts` and `28-create-media-header-without-file.spec.ts`).
