# BUG-04: The unsubscribe toggle activates incomplete settings

| Field | Value |
|---|---|
| **Module** | Unsubscribe settings (إلغاء الاشتراك) |
| **Layer** | **Backend** (API) |
| **Severity** | Medium |
| **Priority** | Medium |
| **Environment** | demo: https://api.demo.sallamaat.com |
| **Account** | Demo test account (pro plan) |
| **Last reproduced** | 2026-12-29 |
| **Automated test** | `tests/specs/api/unsubscribe-settings/10-toggle-incomplete-settings.spec.ts` |

## Description
Saving active unsubscribe settings requires a keyword and a confirmation message (`POST` returns 422 without them). `PUT /toggle` skips this check and activates the settings while both are `null`.

## Steps to reproduce
1. Send `POST /api/unsubscribe-settings` with `is_active: false`, any `unsubscribe_text`, and `keywords_unsubscribe` and `confirmation_message` set to `null`. It is saved (200).
2. Send `PUT /api/unsubscribe-settings/toggle`.
3. Send `GET /api/unsubscribe-settings`.

## Expected result
The toggle is rejected with **422**, and `is_active` stays `false`.

## Actual result
The toggle returns **200** "تم تفعيل نص إلغاء الاشتراك", and the settings are now:
```json
{
  "is_active": true,
  "unsubscribe_text": "Auto API: send Stop now",
  "keywords_unsubscribe": null,
  "confirmation_message": null
}
```

## Notes
- Per the API docs, the toggle controls whether the unsubscribe text is added to campaign messages. With these settings the text would be added with no keyword or confirmation message configured.
- The test restores the original settings when it ends.
