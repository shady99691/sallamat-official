# BUG-07: An ad can be saved with an invalid `trigger_type_appear`

| Field | Value |
|---|---|
| **Module** | Ads settings (الإعلانات) |
| **Layer** | **Backend** (API) |
| **Severity** | Medium |
| **Priority** | Medium |
| **Environment** | demo: https://api.demo.sallamaat.com |
| **Account** | Demo test account (pro plan) |
| **Last reproduced** | 2026-12-29 |
| **Automated test** | `tests/specs/api/ads-settings/19-create-invalid-trigger-type.spec.ts` |

## Description
The API docs allow only `scroll` or `time` for `trigger_type_appear`. The API accepts and saves any text.

## Steps to reproduce
1. Send `POST /api/ads-settings` with valid ad data and `trigger_type_appear = not-a-valid-value`.

## Expected result
**422** with a validation message for `trigger_type_appear`. No ad is created.

## Actual result
**200** "تم إنشاء إعدادات الإعلان بنجاح", and the ad is saved with:
```json
"trigger_type_appear": "not-a-valid-value"
```

## Notes
- The effect on the store was not tested: the test creates the ad as inactive.
