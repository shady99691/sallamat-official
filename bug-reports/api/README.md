# API: bug reports

- **Environment:** demo, https://api.demo.sallamaat.com
- **Account:** demo test account (pro plan)
- **Date:** 2026-12-29 (every bug was reproduced on this date)
- **Found by:** the automated suite in `tests/specs/api`. Each bug has a test that stays red until the bug is fixed.
- **Layer:** all of them are in the backend.

| # | Title | Module | Severity |
|---|---|---|---|
| [BUG-01](BUG-01-error-responses-expose-stack-trace.md) | Error responses expose the full stack trace and server paths | All endpoints (seen on Authentication) | High |
| [BUG-02](BUG-02-duplicate-template-returns-500.md) | Duplicating a message template fails with 500 | Message templates (قوالب الرسائل) | High |
| [BUG-03](BUG-03-whatsapp-statistics-invalid-api-key.md) | WhatsApp statistics return "Invalid x-api-key" with a success status | Statistics (الإحصائيات) | Medium |
| [BUG-04](BUG-04-unsubscribe-toggle-activates-incomplete-settings.md) | The unsubscribe toggle activates incomplete settings | Unsubscribe settings (إلغاء الاشتراك) | Medium |
| [BUG-05](BUG-05-merchant-show-wrong-whatsapp-status.md) | The merchant profile shows WhatsApp as disconnected while the official channel is connected | Authentication › Current merchant | Medium |
| [BUG-06](BUG-06-bulk-deleted-categories-stay-in-list.md) | Bulk-deleted campaign categories still appear in the list | Campaign categories (تصنيفات الحملات) | Medium |
| [BUG-07](BUG-07-ads-invalid-trigger-type-accepted.md) | An ad can be saved with an invalid `trigger_type_appear` | Ads settings (الإعلانات) | Medium |
| [BUG-08](BUG-08-delete-missing-campaign-returns-500.md) | Deleting a campaign that does not exist returns 500 instead of 404 | Manual campaigns (الحملات اليدوية) | Low |
| [BUG-09](BUG-09-update-profile-wrong-success-message.md) | Updating the profile returns the success message of another feature | Authentication › Update profile | Low |

Two more API tests fail because of bugs reported with the upload forms: [BUG-04](../validation/BUG-04-customers-import-exposes-server-path.md) and [BUG-05](../validation/BUG-05-customers-import-5mb-limit-not-enforced.md) in `bug-reports/validation`.

## Run these tests
```bash
npx playwright test --project=api --grep @bug
```
