/**
 * روابط البيئات – مكان واحد بس لكل المشروع.
 *
 * BASE_URL         ➜ المشروع كله (الحساب القديم validUser)        الافتراضي: demo
 * WALLET_BASE_URL  ➜ فولدر المحفظة بس tests/specs/wallet (walletUser) الافتراضي: dev
 *
 * للتشغيل على بيئة تانية من غير ما تغيّر الكود:
 *     $env:BASE_URL="https://dev.sallamaat.com"; npx playwright test ...
 *     $env:WALLET_BASE_URL="https://demo.sallamaat.com"; npx playwright test tests/specs/wallet
 */
const clean = (url: string) => url.replace(/\/+$/, '');

export const BASE_URL = clean(process.env.BASE_URL || 'https://demo.sallamaat.com');
export const WALLET_BASE_URL = clean(process.env.WALLET_BASE_URL || 'https://dev.sallamaat.com');

/**
 * API_URL ➜ الـ backend اللي الـ API tests (tests/specs/api) بتكلمه مباشرة.
 * الافتراضي: نفس بيئة BASE_URL بس على api.  (https://demo.sallamaat.com ➜ https://api.demo.sallamaat.com/api)
 */
export const API_URL = clean(process.env.API_URL || BASE_URL.replace('://', '://api.') + '/api');

/** backend بيئة المحفظة (dev) ➜ تستات محادثات واتساب (tests/specs/whatsapp-chats) */
export const WALLET_API_URL = clean(process.env.WALLET_API_URL || WALLET_BASE_URL.replace('://', '://api.') + '/api');
