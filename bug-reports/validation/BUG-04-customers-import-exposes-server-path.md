# BUG-04: Uploading a corrupted Excel file shows an internal server path

| Field | Value |
|---|---|
| **Module** | Customers (العملاء) › Manual upload (رفع البيانات يدويًا) |
| **Layer** | **Backend** |
| **Severity** | Medium (information disclosure) |
| **Priority** | High |
| **Environment** | demo: https://demo.sallamaat.com/customers (API: https://api.demo.sallamaat.com) |
| **Account** | Demo test account (pro plan) |
| **Found on** | 2026-12-28 · Chromium |
| **Automated test** | `tests/specs/customers/upload-validation/03-corrupted-file.spec.ts` (UI)<br>`tests/specs/api/customers/17-import-corrupted-file.spec.ts` (API) |

## Description
When an `.xlsx` file is corrupted, the API returns the raw exception text and the page shows it to the user. The text includes the full folder path on the server and the library that reads the file.

## Steps to reproduce
1. Log in with the demo account.
2. Create a text file with any content and rename it to `corrupted.xlsx`.
3. Open **العملاء** and click **رفع البيانات يدويًا**.
4. Choose the file and click **تأكيد**.

## Expected result
A clear Arabic message, for example that the file is damaged or can't be read. No server details in the response.

## Actual result
`POST /api/import-customers` returns **400**, and the toast shows its message:
```
Could not find zip member zip:///var/www/salamat_s_api/_work/salamat-backend/salamat-backend/storage/framework/cache/laravel-excel/laravel-excel-<random>#_rels\.rels
```

## Screenshots
![server path in the toast](screenshots/BUG-04-server-path-in-error.png)

## Notes
- The fix belongs in the API: hiding the text only in the page would still leave the path in the response.
- Related: an empty (0 KB) `.xlsx` returns 422 with an English message, "The file field must be a file of type: xls, xlsx, ods, csv, txt.", in the Arabic page.
