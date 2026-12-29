# BUG-09: Updating the profile returns the success message of another feature

| Field | Value |
|---|---|
| **Module** | Authentication › Update profile |
| **Layer** | **Backend** (API) |
| **Severity** | Low |
| **Priority** | Low |
| **Environment** | demo: https://api.demo.sallamaat.com |
| **Account** | Demo test account (pro plan) |
| **Last reproduced** | 2026-12-29 |
| **Automated test** | `tests/specs/api/auth/10-update-success-message.spec.ts` |

## Description
`POST /api/auth/merchant/update` saves the profile, but its message says that the protection status was updated.

## Steps to reproduce
1. Send `POST /api/auth/merchant/update` with `{ "category": "<current value>" }`.

## Expected result
A message about updating the profile data.

## Actual result
**200**:
```json
{ "key": "success", "msg": "تم تحديث حالة الحماية بنجاح." }
```
