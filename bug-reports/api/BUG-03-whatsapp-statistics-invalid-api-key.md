# BUG-03: WhatsApp statistics return "Invalid x-api-key" with a success status

| Field | Value |
|---|---|
| **Module** | Statistics (الإحصائيات) |
| **Layer** | **Backend** (API) |
| **Severity** | Medium |
| **Priority** | High |
| **Environment** | demo: https://api.demo.sallamaat.com |
| **Account** | Demo test account (pro plan) |
| **Last reproduced** | 2026-12-29 |
| **Automated test** | `tests/specs/api/statistics/03-whatsapp.spec.ts` |

## Description
`GET /api/statistics/whatsapp` returns 200 and `key: success`, but the data holds an error instead of statistics.

## Steps to reproduce
1. Send `GET /api/statistics/whatsapp` with a valid token.

## Expected result
**200** with the WhatsApp statistics. If they can't be loaded, an error status and not `success`.

## Actual result
**200**:
```json
{
  "key": "success",
  "msg": "تمت العملية بنجاح",
  "data": { "error": "Invalid x-api-key." }
}
```

## Notes
- There are two problems: the key the server uses for the WhatsApp service looks wrong or missing on demo (to confirm), and the API reports that failure as a success.
