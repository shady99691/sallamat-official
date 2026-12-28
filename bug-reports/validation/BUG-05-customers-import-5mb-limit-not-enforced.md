# BUG-05: The 5 MB limit for the customers file is not enforced

| Field | Value |
|---|---|
| **Module** | Customers (العملاء) › Manual upload (رفع البيانات يدويًا) |
| **Layer** | **Frontend and backend** |
| **Severity** | Low |
| **Priority** | Medium |
| **Environment** | demo: https://demo.sallamaat.com/customers (API: https://api.demo.sallamaat.com) |
| **Account** | Demo test account (pro plan) |
| **Found on** | 2026-12-28 · Chromium |
| **Automated test** | `tests/specs/customers/upload-validation/05-above-max-size.spec.ts` (UI)<br>`tests/specs/api/customers/18-import-above-max-size.spec.ts` (API) |

## Description
The upload dialog says "بحد أقصى 5MB", but a 5.5 MB file is uploaded and read as usual.

## Steps to reproduce
1. Log in with the demo account.
2. Prepare a `.csv` file larger than 5 MB, with columns that don't match the template (so that no customers are added).
3. Open **العملاء** and click **رفع البيانات يدويًا**.
4. Choose the file and click **تأكيد**.

## Expected result
The file is rejected because of its size, ideally before it is uploaded.

## Actual result
The dialog accepts the file. The API reads it and returns **400** "رؤوس الأعمدة الناقصة: …", which is about the columns and not the size.

## Screenshots
![a 5.5 MB file was read by the API](screenshots/BUG-05-file-above-5mb-processed.png)

## Notes
- Only 5.5 MB was tested. A valid customers file above 5 MB was not uploaded, to avoid adding customers to the account.
- If the real limit is higher than 5 MB, the text in the dialog should change instead.
