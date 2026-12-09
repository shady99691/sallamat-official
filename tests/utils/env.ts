/**
 * رابط البيئة اللي التستات بتشتغل عليها – مكان واحد بس لكل المشروع.
 *
 * الافتراضي: بيئة الـ dev  ➜  https://dev.sallamaat.com  (الـ API: https://api.dev.sallamaat.com)
 * للتشغيل على بيئة تانية من غير ما تغيّر الكود:
 *     $env:BASE_URL="https://demo.sallamaat.com"; npx playwright test ...
 */
export const BASE_URL = (process.env.BASE_URL || 'https://dev.sallamaat.com').replace(/\/+$/, '');
