# Wallet feature: bug reports

- **Environment:** dev, https://dev.sallamaat.com (API: https://api.dev.sallamaat.com)
- **Account:** wallet test account (Egypt / Shopify market). Message price: 50.00 EGP
- **Reference:** Sallamat v1 tester guide (`sallamat-v1-cycle-guide.pdf`): UC-1 top-up, UC-2 transactions log, UC-3 campaigns
- **Date:** 2026-12-09
- **Found by:** the automated suite in `tests/specs/wallet`. Each bug has a test that stays red until the bug is fixed.

| # | Title | Module | Layer | Severity |
|---|---|---|---|---|
| [BUG-01](BUG-01-top-up-no-max-limit.md) | Wallet top-up accepts any amount (no maximum limit) | Top-up | Frontend (backend to confirm) | High |
| [BUG-02](BUG-02-campaign-type-filter-always-visible.md) | The "نوع الحملة" filter is always visible in the transactions log | Transactions log | Frontend | Low |
| [BUG-03](BUG-03-empty-period-text.md) | The empty-period message doesn't match the documented text | Transactions log | Frontend | Low |
| [BUG-04](BUG-04-future-dates-selectable.md) | Future dates can be selected in the transactions date range | Transactions log | Frontend | Low |
| [BUG-05](BUG-05-start-blocked-when-balance-covers-one-message.md) | A manual campaign can't start when the balance covers one message but not the total cost | Manual campaigns | Frontend (backend to confirm) | High |
| [BUG-06](BUG-06-pending-status-label-mismatch.md) | Pending top-ups have one name in the status filter and another on the card (found 2026-12-28) | Transactions log | Frontend | Low |

## Questions for the team (not bugs yet)
- **Pending top-ups on the wallet page:** a top-up with status "قيد المعالجة" shows in سجل المعاملات but not in **آخر المعاملات** on the wallet page. Is that intended?
- **Extra status:** the transactions status filter has an extra option, **تعذّرت التسوية**, besides the 4 documented ones. Is it the guide's "successful payment that wasn't settled" status?
- **Top-up limits:** what are the minimum and maximum top-up amounts (needed for BUG-01)?
