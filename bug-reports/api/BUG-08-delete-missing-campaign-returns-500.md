# BUG-08: Deleting a campaign that does not exist returns 500 instead of 404

| Field | Value |
|---|---|
| **Module** | Manual campaigns (الحملات اليدوية) |
| **Layer** | **Backend** (API) |
| **Severity** | Low |
| **Priority** | Low |
| **Environment** | demo: https://api.demo.sallamaat.com |
| **Account** | Demo test account (pro plan) |
| **Last reproduced** | 2026-12-29 |
| **Automated test** | `tests/specs/api/campaigns/19-delete-missing.spec.ts` |

## Description
The API docs list 404 for this endpoint, and automated campaigns and categories already return 404 in the same case. Manual campaigns return a server error.

## Steps to reproduce
1. Send `DELETE /api/campaign/999999999` (an id that does not exist).

## Expected result
**404** with a "not found" message.

## Actual result
**500**:
```json
{ "key": "fail", "msg": "لا يمكن حذف هذه الحملة." }
```
