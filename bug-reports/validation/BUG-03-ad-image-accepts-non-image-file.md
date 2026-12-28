# BUG-03: The ad image field accepts files that are not images

| Field | Value |
|---|---|
| **Module** | Ads (صندوق الإعلان) › Create ad › Design step |
| **Layer** | **Frontend** |
| **Severity** | Medium |
| **Priority** | Medium |
| **Environment** | demo: https://demo.sallamaat.com/advertisements/create-ads (API: https://api.demo.sallamaat.com) |
| **Account** | Demo test account (pro plan) |
| **Found on** | 2026-12-28 · Chromium |
| **Automated test** | `tests/specs/ads/create-validation/02-image-wrong-type.spec.ts` |

## Description
**صورة الإعلان** says it accepts PNG and JPG, but a text or PDF file is accepted too. The preview shows a broken image, and the merchant can continue to the last step and launch the ad.

## Steps to reproduce
1. Log in with the demo account.
2. Open **صندوق الإعلان** and click **إنشاء إعلان**.
3. Click **صورة الإعلان**. In the file picker, switch the filter to **All files** and choose a `.txt` file.
4. Click **الخطوة القادمة** until the last step.
5. Click **إطلاق الإعلان**.

## Expected result
The file is rejected in the first step with a message about the allowed types (PNG, JPG).

## Actual result
- The file is accepted, and the preview shows a broken image.
- All the steps can be completed, and **إطلاق الإعلان** is enabled.
- The page sends `POST /api/ads-settings` with the text file as the photo:
```
Content-Disposition: form-data; name="photo"; filename="photo.plain"
Content-Type: text/plain
```

## Screenshots
![broken image after a text file was accepted](screenshots/BUG-03-txt-accepted-as-ad-image.png)

## Notes
- The UI test blocks the request so that no broken ad is created.
- **Backend checked:** `POST /api/ads-settings` rejects a `.txt` and a `.pdf` photo with 422 and a message about the allowed types, so no broken ad is saved. Only the page needs a fix (`tests/specs/api/ads-settings/20-create-photo-wrong-type.spec.ts`).
- The 2 MB size limit on the same field works.
- A `.pdf` file gives the same result in the first step.
