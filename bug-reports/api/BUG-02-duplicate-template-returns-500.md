# BUG-02: Duplicating a message template fails with 500

| Field | Value |
|---|---|
| **Module** | Message templates (قوالب الرسائل) |
| **Layer** | **Backend** (API) |
| **Severity** | High |
| **Priority** | High |
| **Environment** | demo: https://api.demo.sallamaat.com |
| **Account** | Demo test account (pro plan) |
| **Last reproduced** | 2026-12-29 |
| **Automated test** | `tests/specs/api/message-templates/22-duplicate-template.spec.ts` |

## Description
`GET /api/message-templates/duplicate/{id}` fails for an approved template that belongs to the account.

## Steps to reproduce
1. Get the id of an approved template from `GET /api/message-templates`.
2. Send `GET /api/message-templates/duplicate/{id}`.

## Expected result
**200**, and a new template with the same content appears in the list.

## Actual result
**500**:
```json
{ "key": "fail", "msg": "حدث خطأ أثناء نسخ قالب الرسالة." }
```

## Notes
- Reproduced on 2026-12-29 with template id 227. The server log for this request should show the cause.
