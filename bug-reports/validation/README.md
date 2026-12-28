# Create and upload forms: bug reports

- **Environment:** demo, https://demo.sallamaat.com (API: https://api.demo.sallamaat.com)
- **Account:** demo test account (pro plan)
- **Date:** 2026-12-28
- **Found by:** the automated validation suite (`npm run test:validation`). Each bug has a test that stays red until the bug is fixed.

| # | Title | Module | Layer | Severity |
|---|---|---|---|---|
| [BUG-01](BUG-01-template-missing-header-raw-js-error.md) | A template header without text or a file shows a raw JavaScript error | Create template | Frontend | Medium |
| [BUG-02](BUG-02-template-button-invalid-url-no-message.md) | A template link button with an empty or invalid URL blocks submit without any message | Create template | Frontend | Medium |
| [BUG-03](BUG-03-ad-image-accepts-non-image-file.md) | The ad image field accepts files that are not images | Create ad | Frontend | Medium |
| [BUG-04](BUG-04-customers-import-exposes-server-path.md) | Uploading a corrupted Excel file shows an internal server path | Customers upload | Backend | Medium |
| [BUG-05](BUG-05-customers-import-5mb-limit-not-enforced.md) | The 5 MB limit for the customers file is not enforced | Customers upload | Frontend and backend | Low |

## Questions for the team (not bugs yet)
- **Automated campaign delay:** the hours and minutes fields have a maximum of 23 and 59, but larger values are accepted and converted correctly (25 hours becomes "يوم واحد و ساعة واحدة"). Is that intended?
- **Campaign name length:** the first step of a manual campaign accepts a 300-character name. Is there a maximum length?
