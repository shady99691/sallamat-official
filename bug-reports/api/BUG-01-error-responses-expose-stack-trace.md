# BUG-01: Error responses expose the full stack trace and server paths

| Field | Value |
|---|---|
| **Module** | All endpoints (seen on Authentication) |
| **Layer** | **Backend** (API) |
| **Severity** | High (information disclosure) |
| **Priority** | High |
| **Environment** | demo: https://api.demo.sallamaat.com |
| **Account** | Demo test account (pro plan) |
| **Last reproduced** | 2026-12-29 |
| **Automated test** | `tests/specs/api/auth/17-error-hides-stack-trace.spec.ts` |

## Description
When a request fails at the framework level, the API returns the exception class, the file path on the server and the full stack trace. This usually means debug mode (`APP_DEBUG`) is on.

## Steps to reproduce
1. Send `PUT /api/auth/merchant/protected-status` with a valid token (the route supports only POST).
2. Look at the response body.

## Expected result
**405** with a short message only. No `exception`, `file`, `line` or `trace`.

## Actual result
**405** with:
```json
{
  "message": "The PUT method is not supported for route api/auth/merchant/protected-status. Supported methods: POST.",
  "exception": "Symfony\\Component\\HttpKernel\\Exception\\MethodNotAllowedHttpException",
  "file": "/var/www/salamat_s_api/_work/salamat-backend/salamat-backend/vendor/laravel/framework/src/Illuminate/Routing/AbstractRouteCollection.php",
  "line": 123,
  "trace": [ ... ]
}
```

## Notes
- Please check that debug mode is off in production too. Only demo was tested.
- Related: [validation BUG-04](../validation/BUG-04-customers-import-exposes-server-path.md) exposes a server path through a different response (a corrupted Excel file).
