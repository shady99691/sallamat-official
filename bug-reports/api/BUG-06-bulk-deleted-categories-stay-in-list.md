# BUG-06: Bulk-deleted campaign categories still appear in the list

| Field | Value |
|---|---|
| **Module** | Campaign categories (تصنيفات الحملات) |
| **Layer** | **Backend** (API) |
| **Severity** | Medium |
| **Priority** | Medium |
| **Environment** | demo: https://api.demo.sallamaat.com |
| **Account** | Demo test account (pro plan) |
| **Last reproduced** | 2026-12-29 |
| **Automated test** | `tests/specs/api/campaign-categories/07-bulk-delete.spec.ts` |

## Description
After a bulk delete, the category returns 404 when opened, but `GET /api/campaign-category` still lists it for a while. Deleting a single category does not have this problem, so the bulk delete may not be clearing a cached list (to confirm).

## Steps to reproduce
1. Create a category with `POST /api/campaign-category`, then load the list with `GET /api/campaign-category` to get its id.
2. Send `DELETE /api/delete-campaigns-category-list` with `{ "ids": [<id>] }`. It returns 200 "تم الحذف بنجاح".
3. Send `GET /api/campaign-category/<id>`. It returns 404.
4. Send `GET /api/campaign-category` again.

## Expected result
The deleted category is not in the list.

## Actual result
The list still contains it. In the run on 2026-12-29, category 82 was deleted and the list returned ids `[82, 2]`.
