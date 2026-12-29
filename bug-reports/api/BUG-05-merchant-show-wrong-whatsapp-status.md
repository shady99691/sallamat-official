# BUG-05: The merchant profile shows WhatsApp as disconnected while the official channel is connected

| Field | Value |
|---|---|
| **Module** | Authentication › Current merchant |
| **Layer** | **Backend** (API) |
| **Severity** | Medium |
| **Priority** | Medium |
| **Environment** | demo: https://api.demo.sallamaat.com |
| **Account** | Demo test account (pro plan) |
| **Last reproduced** | 2026-12-29 |
| **Automated test** | `tests/specs/api/auth/18-whatsapp-status-matches-connection.spec.ts` |

## Description
`GET /api/auth/merchant/show` and `GET /api/whatsapp/official/status` disagree about the same account. The values in `show` match the disconnected web channel, not the active official one.

## Steps to reproduce
1. Use an account whose active channel is `official` and connected.
2. Send `GET /api/whatsapp/official/status`.
3. Send `GET /api/auth/merchant/show` and compare.

## Expected result
`whatsapp_status` is "متصل" and `whatsapp_phone` is the number of the official channel.

## Actual result
| Endpoint | Status | Number |
|---|---|---|
| `/whatsapp/official/status` | `active_channel: official`, `active_status: connected` | the connected number |
| `/auth/merchant/show` | `whatsapp_status: "غير متصل"` | `whatsapp_phone: null` |

## Notes
- To confirm: the official status response also has `phone_status: "EXPIRED"` next to `status: "connected"`. If an expired number should count as disconnected, then the official status endpoint is the one that is wrong. Either way the two endpoints should agree.
