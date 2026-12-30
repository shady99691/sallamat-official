# أوامر الرن – Sallamat

انسخ الأمر اللي عايزه وشغله في التيرمنال من فولدر المشروع.

---

## 🔁 كل التستات

```bash
npx playwright test
```

### 🐞 كل التستات + تسجيل البجز (من غير البيرفورمنس)

```bash
npm run test:all

# فولدر معين بنفس الطريقة
npm run test:all -- tests/specs/templates
```

> بيشتغل من غير توقف ومن غير ما البراوزر يظهر، وفي الآخر بيكتب `bug-reports/runs/<التاريخ>/README.md` وملف وسكرين شوت لكل تيست وقع:
> **Known bugs** = تستات `@bug`، و **Needs review** = وقعات جديدة لازم تتراجع قبل ما تتسجل كبج.

---

## 📋 كل الأوامر المختصرة

> أي أمر منهم ينفع تضيف عليه بعد `--` ، مثال: `npm run test:templates -- --workers=1`
> عشان البراوزر ميقفش بعد كل تيست UI: `$env:NO_PAUSE="1"` (PowerShell). `test:all` بيعمل كده لوحده.

### 🧪 عام

| الأمر | بيشغّل إيه |
|---|---|
| `npm run test:all` | كل التستات (UI + API) + تسجيل البجز |
| `npm test` أو `npm run test:regression` | كل التستات (UI + API) من غير تقارير بجز |
| `npm run test:ui` | تستات الـ UI بس |
| `npm run test:api` | تستات الـ API بس |
| `npm run test:all -- --project=chromium` | الـ UI بس + تسجيل البجز |
| `npm run test:all -- --project=api` | الـ API بس + تسجيل البجز |
| `npm run test:smoke` | الأساسيات (UI + API) |
| `npm run test:bugs` | البجز المعروفة بس |
| `npm run test:no-bugs` | كله ما عدا البجز المعروفة |

### 🖥️ UI

| الأمر | بيشغّل إيه |
|---|---|
| `npm run test:validation` | كل شاشات الإنشاء والرفع ببيانات غلط |
| `npm run test:auth` | اللوجين (UI + API) |
| `npm run test:dashboard` | الرئيسية |
| `npm run test:campaigns` | الحملات كلها (إنشاء + validation + فلاتر) |
| `npm run test:filters` | فلاتر الحملات اليدوية والتلقائية |
| `npm run test:filters:manual` | فلاتر الحملات اليدوية |
| `npm run test:filters:auto` | فلاتر الحملات التلقائية |
| `npm run test:auto:search` | الحملات التلقائية: البحث |
| `npm run test:auto:status` | الحملات التلقائية: الحالة |
| `npm run test:auto:event` | الحملات التلقائية: الحدث |
| `npm run test:auto:template-status` | الحملات التلقائية: حالة القالب |
| `npm run test:auto:date-range` | الحملات التلقائية: التاريخ |
| `npm run test:auto:sorting` | الحملات التلقائية: الترتيب |
| `npm run test:templates` | القوالب كلها |
| `npm run test:templates:manage` | القوالب: معاينة + تعديل + حذف |
| `npm run test:templates:edit` | القوالب: معاينة وتعديل |
| `npm run test:templates:delete` | القوالب: حذف |
| `npm run test:ads` | الإعلانات كلها |
| `npm run test:ads:filters` | الإعلانات: البحث والفلاتر |
| `npm run test:customers` | العملاء كله |
| `npm run test:customers:filters` | العملاء: البحث والفلاتر |
| `npm run test:customers:groups` | العملاء: المجموعات |
| `npm run test:widget` | واتساب ودجت |
| `npm run test:settings` | الإعدادات |
| `npm run test:wallet` | المحفظة كلها (dev) |
| `npm run test:wallet:view` | المحفظة: الصفحة |
| `npm run test:wallet:topup` | المحفظة: الشحن |
| `npm run test:wallet:transactions` | المحفظة: سجل المعاملات |
| `npm run test:wallet:manual` | المحفظة: الحملات اليدوية |
| `npm run test:wallet:auto` | المحفظة: الحملات التلقائية |
| `npm run test:chats` | محادثات واتساب كلها: UI + API (dev) |
| `npm run test:chats:ui` | محادثات واتساب: الواجهة |
| `npm run test:chats:api` | محادثات واتساب: الـ API |

### 🔌 API

| الأمر | بيشغّل إيه |
|---|---|
| `npm run test:api:smoke` | أساسيات الـ API |
| `npm run test:api:auth` | اللوجين والبروفايل والباسورد |
| `npm run test:api:customers` | العملاء + الاستيراد |
| `npm run test:api:groups` | مجموعات العملاء |
| `npm run test:api:snapshot` | تقسيم المجموعات |
| `npm run test:api:campaigns` | الحملات اليدوية |
| `npm run test:api:auto-campaigns` | الحملات التلقائية |
| `npm run test:api:categories` | تصنيفات الحملات |
| `npm run test:api:templates` | قوالب الرسائل |
| `npm run test:api:ads` | الإعلانات |
| `npm run test:api:statistics` | الإحصائيات |
| `npm run test:api:logs` | سجل العميل |
| `npm run test:api:locations` | الدول والمدن |
| `npm run test:api:widget` | واتساب ودجت |
| `npm run test:api:unsubscribe` | إلغاء الاشتراك |

### 🧰 أدوات

| الأمر | بيعمل إيه |
|---|---|
| `npm run test:debug -- <مسار الفايل>` | تشغيل خطوة بخطوة |
| `npm run test:cross-browser -- <مسار>` | Chromium + Firefox + WebKit |
| `npm run test:firefox -- <مسار>` | Firefox بس |
| `npm run test:webkit -- <مسار>` | WebKit (Safari) بس |
| `npm run report` | يفتح آخر ريبورت HTML |
| `npm run typecheck` | يراجع أخطاء TypeScript من غير رن |
| `npm run perf:check` | يراجع نتايج JMeter (التفاصيل في قسم الأداء) |

---

## 🏷️ Smoke / Regression / Bugs (Tags)

| Tag | يعني إيه |
|---|---|
| `@smoke` | الأساسيات (20 تست – حوالي دقيقتين): **UI (12)** لوجين، بحث الحملات/العملاء/الإعلانات، المحفظة والشحن والسجل ونوافذ تأكيد الحملات، وفتح محادثة واتساب وإرسال رسالة (محاكاة) + **API (8)** بيانات التاجر، ليستات العملاء والمجموعات والقوالب والحملات اليدوية والتلقائية، ملخص الإحصائيات، محادثات واتساب. مفيش إرسال ولا داتا جديدة |
| `@bug` | تستات البجز المعروفة – بتقع أحمر لحد ما البج يتصلح |
| `@spend` | بيصرف فلوس حقيقية أو بيبعت رسالة واتساب حقيقية (Skipped من غير `ALLOW_SPEND=1`) |
| `@payment` | بيبدأ عملية شحن حقيقية لحد صفحة Shopify (مش بيدفع) |

```bash
# Smoke (الأساسيات)
npm run test:smoke

# Smoke الـ API بس (ثواني)
npm run test:api:smoke

# Regression (كل التستات)
npm run test:regression

# البجز المعروفة بس
npm run test:bugs

# كل التستات ما عدا البجز المعروفة
npm run test:no-bugs

# أي Tag مع أي فولدر
npx playwright test tests/specs/wallet --grep @smoke
```

## ☁️ الرن من GitHub Actions

**لوحده:** الـ smoke بيشتغل مع كل push أو PR على `main`.

**الرن الليلي متوقف:** الـ regression (كل التستات) بيشتغل يدوي بس من Actions ← Run workflow.

**يدوي من الموقع:** GitHub ➜ **Actions** ➜ **Playwright Tests** ➜ **Run workflow** ➜ اختار ➜ **Run workflow**

| الاختيار | القيم | يعني إيه |
|---|---|---|
| `suite` | `smoke` / `regression` / `bugs` | الأساسيات / كل التستات / البجز المعروفة بس |
| `tests` | مسار فولدر أو فايل (اختياري) | مثال: `tests/specs/customers` أو `tests/specs/api/campaigns` – فاضي = الكل |
| `browsers` | `chromium` / `all` | `all` ➜ تستات الـ UI على Chromium + Firefox + WebKit (Safari) |

النتيجة السريعة: افتح الرن ➜ هتلاقي في صفحة الرن على طول:
- جدول بالأرقام (نجح / وقع / flaky / skipped + الوقت)
- أسماء التستات اللي **وقعت** ظاهرة على طول (والبجز المعروفة عليها 🐞)
- قوايم مقفولة (دوس عليها تتفتح) بأسماء التستات اللي **نجحت** واللي كانت **flaky** واللي اتعملها **skip**، مع وقت كل تست

الريبورت: افتح الرن ➜ تحت **Artifacts** نزّل `playwright-report-<suite>` ➜ فك الضغط وافتح `index.html`.

تقارير البجز: من نفس المكان نزّل `bug-reports-<suite>` ➜ افتح `README.md` (نفس تقارير `npm run test:all`، وبيظهر بس لو فيه تستات وقعت).

> تستات `@bug` بتتشغل مرة واحدة من غير retry (هي كده كده هتقع، والإعادة بتضيّع وقت ولوجين).

**يدوي من التيرمنال (محتاج [GitHub CLI](https://cli.github.com/) + `gh auth login` مرة واحدة):**

```bash
# Smoke
gh workflow run "Playwright Tests" -f suite=smoke

# Regression (كل التستات)
gh workflow run "Playwright Tests" -f suite=regression

# البجز المعروفة بس
gh workflow run "Playwright Tests" -f suite=bugs

# فولدر معين
gh workflow run "Playwright Tests" -f suite=regression -f tests=tests/specs/api

# كل المتصفحات
gh workflow run "Playwright Tests" -f suite=regression -f browsers=all

# متابعة الرن ونتيجته
gh run watch
gh run list --workflow="Playwright Tests" --limit 5

# تنزيل الريبورت بتاع آخر رن
gh run download --name playwright-report-smoke
```

> ⚠️ متشغّلش من الجهاز ومن GitHub في نفس الوقت: الأكونتات مشتركة والـ demo بيرفض اللوجين الكتير ورا بعض ➜ التستات تقع من غير سبب حقيقي.
> البيرفورمنس (JMeter) مش على GitHub – بيتشغّل من الجهاز بس (فولدر `performance`).

## 🌐 البيئات

المشروع كله على **demo**، وفولدر المحفظة (`tests/specs/wallet`) ومحادثات واتساب (`tests/specs/whatsapp-chats`) بس على **dev** – الروابط في `tests/utils/env.ts`.

```powershell
# المشروع على بيئة تانية
$env:BASE_URL="https://dev.sallamaat.com"; npx playwright test tests/specs/customers

# المحفظة على بيئة تانية
$env:WALLET_BASE_URL="https://demo.sallamaat.com"; npx playwright test tests/specs/wallet
```

## 🧭 المتصفحات (Cross-browser)

الرن العادي على **Chromium** بس. Firefox و WebKit (Safari) بيتضافوا لتستات الـ UI لما تطلبهم (الـ API مش بيتأثر).
في GitHub Actions: Run workflow ➜ `browsers = all`.

```bash
# التلاتة مع بعض (أي فولدر)
npm run test:cross-browser -- tests/specs/customers

# براوزر واحد
npm run test:firefox -- tests/specs/campaigns/manual-filters
npm run test:webkit -- tests/specs/customers/filters/01-search.spec.ts
```

## 🧹 تنضيف الداتا (لوحده في آخر كل رن)

في آخر أي رن الـ `cleanupReporter` بيمسح داتا التستات من الأكونت اللي اتستخدم في الرن ده بس:
مسودات الحملات اليدوية، والحملات التلقائية (بيوقفها ويمسحها)، وتصنيفات الحملات، ومجموعات العملاء.
بيلمس بس الحاجات اللي اسمها بيبدأ بـ `Auto Campaign` / `AutoGroup` / `Auto Group` / `Auto Category` / `Wallet` / `Bug evidence` وفيه timestamp
➜ أي داتا حقيقية على الأكونت مستحيل تتمسح. (القوالب والحملات اللي اتبعتت والشحنات المعلّقة مش بتتلمس)

```powershell
# يطبع اللي هيتمسح من غير ما يمسح
$env:CLEANUP_DRY_RUN="1"; npx playwright test --grep @smoke

# من غير تنضيف خالص
$env:CLEANUP="0"; npx playwright test tests/specs/campaigns

# رجّعهم زي ما كانوا
Remove-Item Env:CLEANUP_DRY_RUN, Env:CLEANUP -ErrorAction SilentlyContinue
```

---

## 🏠 Dashboard (الرئيسية)

```bash
# الفولدر كله – login واحد لكل worker (--workers=1 ➜ login واحد بس)
npx playwright test tests/specs/dashboard --workers=1

# كروت الإحصائيات (جهات الاتصال، السلات المتروكة، قيمتها، التحويلات، الزوار) = /api/statistics/summary
npx playwright test tests/specs/dashboard/01-summary-cards.spec.ts

# معدل التحويل (عدد السلات المحوّلة + النسبة)
npx playwright test tests/specs/dashboard/02-conversion-rate.spec.ts

# الهدف الشهري (المنجز + الهدف + النسبة) – عرض بس
npx playwright test tests/specs/dashboard/03-monthly-goal.spec.ts

# جدول أعلى 5 عملاء شراء = /api/statistics/orders
npx playwright test tests/specs/dashboard/04-top-customers.spec.ts

# جدول أعلى 5 سلال متروكة = /api/statistics/cart
npx playwright test tests/specs/dashboard/05-top-abandoned-carts.spec.ts

# فلتر التاريخ على الـ 2 charts (من 1 لـ 10 في الشهر اللي فات)
npx playwright test tests/specs/dashboard/06-chart-date-filter.spec.ts

# تعديل الهدف الشهري ➜ ريفريش ➜ يرجّع الهدف القديم
npx playwright test tests/specs/dashboard/07-edit-monthly-goal.spec.ts

# 🐞 abandoned_carts_count بيرجع النسبة مكان العدد (Failed لحد ما يتصلح)
npx playwright test tests/specs/dashboard/08-abandoned-carts-count.spec.ts

# 🐞 عمود "مدة بقاء السلة" بيعرض "-" مع إن الـ API فيه المدة (Failed لحد ما يتصلح)
npx playwright test tests/specs/dashboard/09-abandoned-cart-duration.spec.ts

# الهدف بقيم غلط (صفر / سالب / فاضي / كسر) ➜ رسالة خطأ ومفيش حفظ
npx playwright test tests/specs/dashboard/10-goal-invalid-values.spec.ts

# الهدف أكبر من 999,999,999 ➜ 422 + "فشل في تحديث الهدف الشهري"
npx playwright test tests/specs/dashboard/11-goal-above-max.spec.ts

# الهدف = 999,999,999 (الحد الأقصى) بيتحفظ ➜ يرجّع القديم
npx playwright test tests/specs/dashboard/12-goal-max-value.spec.ts
```

## 🔐 Auth

```bash
# الفولدر كله
npx playwright test tests/specs/auth

# Login (UI)
npx playwright test tests/specs/auth/login.spec.ts

# Login (API)
npx playwright test tests/specs/auth/login.api.spec.ts
```

---

## 🔌 API (الـ backend مباشرة – api.demo.sallamaat.com)

> Project لوحده اسمه **`api`** (من غير براوزر، worker واحد عشان الداتا المشتركة): فيه `tests/specs/api` + `tests/specs/auth/login.api.spec.ts`.
> الـ login بيتعمل **مرة واحدة** والـ token بيتحفظ في `playwright/.auth/api-token.json` (gitignored) ويتستخدم في الرنات اللي بعدها لحد ما يبوظ.
> الـ docs: `api-docs/sallamat-openapi.json` (من https://api.demo.sallamaat.com/api/docs?api-docs.json).
> بيئة تانية: `$env:API_URL="https://api.dev.sallamaat.com/api"`

```bash
# كل الـ API tests
npm run test:api
npx playwright test --project=api

# مجموعات العملاء (CRUD + validation) – أي مجموعة بتتعمل بتتمسح بعد التيست
npm run test:api:groups
npx playwright test tests/specs/api/customer-groups/01-list-groups.spec.ts
npx playwright test tests/specs/api/customer-groups/02-create-group.spec.ts
npx playwright test tests/specs/api/customer-groups/03-create-empty-name.spec.ts
npx playwright test tests/specs/api/customer-groups/04-create-duplicate-name.spec.ts
npx playwright test tests/specs/api/customer-groups/05-create-with-customers.spec.ts
npx playwright test tests/specs/api/customer-groups/06-rename-group.spec.ts
npx playwright test tests/specs/api/customer-groups/07-filter-name-with-space.spec.ts
npx playwright test tests/specs/api/customer-groups/08-add-remove-customers.spec.ts
npx playwright test tests/specs/api/customer-groups/09-duplicate-group.spec.ts
npx playwright test tests/specs/api/customer-groups/10-delete-group.spec.ts
npx playwright test tests/specs/api/customer-groups/11-bulk-delete-groups.spec.ts
npx playwright test tests/specs/api/customer-groups/12-show-missing-group.spec.ts
npx playwright test tests/specs/api/customer-groups/13-no-token.spec.ts

# العملاء (ليست، بحث، فلاتر، ترتيب، بلاك ليست، قالب الاستيراد، حظر/فك حظر، سجل العميل)
# 13 و 15 بيحظروا عميل تست ("Auto Customer …") وبيرجّعوه زي ما كان – الباقي قراءة أو validation
npm run test:api:customers
npx playwright test tests/specs/api/customers/01-list-customers.spec.ts
npx playwright test tests/specs/api/customers/02-pagination.spec.ts
npx playwright test tests/specs/api/customers/03-get-customer.spec.ts
npx playwright test tests/specs/api/customers/04-get-missing-customer.spec.ts
npx playwright test tests/specs/api/customers/05-search-by-mobile.spec.ts
npx playwright test tests/specs/api/customers/06-search-no-results.spec.ts
npx playwright test tests/specs/api/customers/07-filter-gender.spec.ts
npx playwright test tests/specs/api/customers/08-sort.spec.ts
npx playwright test tests/specs/api/customers/09-blacklist.spec.ts
npx playwright test tests/specs/api/customers/10-no-token.spec.ts
npx playwright test tests/specs/api/customers/11-download-import-template.spec.ts
npx playwright test tests/specs/api/customers/12-import-invalid-file.spec.ts
npx playwright test tests/specs/api/customers/13-block-and-unblock.spec.ts
npx playwright test tests/specs/api/customers/14-block-invalid-mobile.spec.ts
npx playwright test tests/specs/api/customers/15-toggle-blacklist.spec.ts
npx playwright test tests/specs/api/customers/16-customer-logs.spec.ts
# 🐞 ملف xlsx تالف ➜ الرد بيكشف مسار السيرفر
npx playwright test tests/specs/api/customers/17-import-corrupted-file.spec.ts
# 🐞 ملف أكبر من 5MB ➜ الحجم مش بيتراجع
npx playwright test tests/specs/api/customers/18-import-above-max-size.spec.ts

# الحملات اليدوية (ليست، فلتر الحالة، مسودة: إنشاء/تعديل/تكرار/مسح، validation، تقرير الحملة وتصديره)
# مسودات بس (save_as_draft ➜ مفيش إرسال) وبتتمسح بعد التيست – مفيش تيست بيعمل run لحملة
npm run test:api:campaigns
npx playwright test tests/specs/api/campaigns/01-list-campaigns.spec.ts
npx playwright test tests/specs/api/campaigns/02-filter-by-status.spec.ts
npx playwright test tests/specs/api/campaigns/03-create-draft.spec.ts
npx playwright test tests/specs/api/campaigns/04-create-empty-body.spec.ts
npx playwright test tests/specs/api/campaigns/05-create-duplicate-name.spec.ts
npx playwright test tests/specs/api/campaigns/06-groups-target-without-groups.spec.ts
npx playwright test tests/specs/api/campaigns/07-past-publish-date.spec.ts
npx playwright test tests/specs/api/campaigns/08-negative-delay.spec.ts
npx playwright test tests/specs/api/campaigns/09-update-draft.spec.ts
npx playwright test tests/specs/api/campaigns/10-show-missing.spec.ts
npx playwright test tests/specs/api/campaigns/11-duplicate-campaign.spec.ts
npx playwright test tests/specs/api/campaigns/12-delete-campaign.spec.ts
npx playwright test tests/specs/api/campaigns/13-bulk-delete.spec.ts
npx playwright test tests/specs/api/campaigns/14-run-or-pause-invalid-status.spec.ts
npx playwright test tests/specs/api/campaigns/15-report-details.spec.ts
npx playwright test tests/specs/api/campaigns/16-report-export.spec.ts
npx playwright test tests/specs/api/campaigns/17-report-missing.spec.ts
npx playwright test tests/specs/api/campaigns/18-no-token.spec.ts
npx playwright test tests/specs/api/campaigns/19-delete-missing.spec.ts

# تصنيفات الحملات (ليست، إنشاء، تعديل، ربط حملات، مسح، مسح جماعي) – التصنيفات بتتمسح بعد التيست
npm run test:api:categories
npx playwright test tests/specs/api/campaign-categories/01-list-categories.spec.ts
npx playwright test tests/specs/api/campaign-categories/02-create-category.spec.ts
npx playwright test tests/specs/api/campaign-categories/03-create-empty-name.spec.ts
npx playwright test tests/specs/api/campaign-categories/04-update-category.spec.ts
npx playwright test tests/specs/api/campaign-categories/05-assign-campaigns.spec.ts
npx playwright test tests/specs/api/campaign-categories/06-delete-category.spec.ts
npx playwright test tests/specs/api/campaign-categories/07-bulk-delete.spec.ts
npx playwright test tests/specs/api/campaign-categories/08-show-missing.spec.ts
npx playwright test tests/specs/api/campaign-categories/09-no-token.spec.ts

# الحملات التلقائية (ليست، الأحداث، القوالب المتاحة، حالة الربط، إنشاء مقفولة/تعديل/مسح، الأحداث الفاشلة)
# بتتعمل مقفولة (is_active: false) ومفيش تيست بيفعّلها ➜ مفيش رسايل على أحداث المتجر
npm run test:api:auto-campaigns
npx playwright test tests/specs/api/automated-campaigns/01-list-auto-campaigns.spec.ts
npx playwright test tests/specs/api/automated-campaigns/02-all-events.spec.ts
npx playwright test tests/specs/api/automated-campaigns/03-available-events.spec.ts
npx playwright test tests/specs/api/automated-campaigns/04-available-templates.spec.ts
npx playwright test tests/specs/api/automated-campaigns/05-connection-status.spec.ts
npx playwright test tests/specs/api/automated-campaigns/06-create-inactive.spec.ts
npx playwright test tests/specs/api/automated-campaigns/07-create-empty-body.spec.ts
npx playwright test tests/specs/api/automated-campaigns/08-create-invalid-event.spec.ts
npx playwright test tests/specs/api/automated-campaigns/09-update.spec.ts
npx playwright test tests/specs/api/automated-campaigns/10-delete.spec.ts
npx playwright test tests/specs/api/automated-campaigns/11-show-missing.spec.ts
npx playwright test tests/specs/api/automated-campaigns/12-failed-events.spec.ts
npx playwright test tests/specs/api/automated-campaigns/13-no-token.spec.ts

# قوالب الرسائل (ليست، فلاتر، ملخص، مفضلة، مزامنة Meta، إنشاء، تعديل، تكرار، مسح)
npm run test:api:templates
npx playwright test tests/specs/api/message-templates/01-list-templates.spec.ts
npx playwright test tests/specs/api/message-templates/02-pagination.spec.ts
npx playwright test tests/specs/api/message-templates/03-filter-status.spec.ts
npx playwright test tests/specs/api/message-templates/04-filter-category.spec.ts
npx playwright test tests/specs/api/message-templates/05-search-by-name.spec.ts
npx playwright test tests/specs/api/message-templates/06-search-no-results.spec.ts
npx playwright test tests/specs/api/message-templates/07-show-template.spec.ts
npx playwright test tests/specs/api/message-templates/08-show-missing-template.spec.ts
npx playwright test tests/specs/api/message-templates/09-summary.spec.ts
npx playwright test tests/specs/api/message-templates/10-toggle-favourite.spec.ts
npx playwright test tests/specs/api/message-templates/11-auto-sync-toggle.spec.ts
npx playwright test tests/specs/api/message-templates/12-auto-sync-invalid.spec.ts
npx playwright test tests/specs/api/message-templates/13-meta-sync.spec.ts
npx playwright test tests/specs/api/message-templates/14-create-template.spec.ts
npx playwright test tests/specs/api/message-templates/15-create-empty-content.spec.ts
npx playwright test tests/specs/api/message-templates/16-create-empty-name.spec.ts
npx playwright test tests/specs/api/message-templates/17-create-duplicate-name.spec.ts
npx playwright test tests/specs/api/message-templates/18-create-invalid-category.spec.ts
npx playwright test tests/specs/api/message-templates/19-delete-pending-template.spec.ts
npx playwright test tests/specs/api/message-templates/20-update-template.spec.ts
npx playwright test tests/specs/api/message-templates/21-update-empty-content.spec.ts
npx playwright test tests/specs/api/message-templates/22-duplicate-template.spec.ts
npx playwright test tests/specs/api/message-templates/23-delete-template.spec.ts
npx playwright test tests/specs/api/message-templates/24-bulk-delete-templates.spec.ts
npx playwright test tests/specs/api/message-templates/25-bulk-delete-no-ids.spec.ts
npx playwright test tests/specs/api/message-templates/26-no-token.spec.ts
# Header نص وفاضي ➜ 422
npx playwright test tests/specs/api/message-templates/27-create-empty-header-text.spec.ts
# Header صورة / فيديو / ملف من غير ملف ➜ 422
npx playwright test tests/specs/api/message-templates/28-create-media-header-without-file.spec.ts
# زر رابط بقيمة فاضية / مش رابط ➜ 422
npx playwright test tests/specs/api/message-templates/29-create-button-invalid-url.spec.ts

# إعدادات الإعلانات (إنشاء، تعديل، تفعيل، صفحات محددة، مسح، validation) – إعلانات التست "Auto Ad API …" بتتعمل مقفولة وبتتمسح بعد التيست
npm run test:api:ads
npx playwright test tests/specs/api/ads-settings/01-list-ads.spec.ts
npx playwright test tests/specs/api/ads-settings/02-create-ad.spec.ts
npx playwright test tests/specs/api/ads-settings/03-show-ad.spec.ts
npx playwright test tests/specs/api/ads-settings/04-show-missing-ad.spec.ts
npx playwright test tests/specs/api/ads-settings/05-search-by-title.spec.ts
npx playwright test tests/specs/api/ads-settings/06-search-no-results.spec.ts
npx playwright test tests/specs/api/ads-settings/07-create-without-photo.spec.ts
npx playwright test tests/specs/api/ads-settings/08-create-without-main-title.spec.ts
npx playwright test tests/specs/api/ads-settings/09-create-invalid-enums.spec.ts
npx playwright test tests/specs/api/ads-settings/10-update-ad.spec.ts
npx playwright test tests/specs/api/ads-settings/11-specific-pages.spec.ts
npx playwright test tests/specs/api/ads-settings/12-enable-disable.spec.ts
npx playwright test tests/specs/api/ads-settings/13-max-active-ads.spec.ts
npx playwright test tests/specs/api/ads-settings/14-delete-ad.spec.ts
npx playwright test tests/specs/api/ads-settings/15-bulk-delete-ads.spec.ts
npx playwright test tests/specs/api/ads-settings/16-bulk-delete-no-ids.spec.ts
npx playwright test tests/specs/api/ads-settings/17-upload-js-no-file.spec.ts
npx playwright test tests/specs/api/ads-settings/18-no-token.spec.ts
npx playwright test tests/specs/api/ads-settings/19-create-invalid-trigger-type.spec.ts
# الصورة ملف txt / PDF ➜ 422
npx playwright test tests/specs/api/ads-settings/20-create-photo-wrong-type.spec.ts

# الإحصائيات (كروت الرئيسية، أعلى العملاء والسلات، الشارتات وفلتر التاريخ، تقرير الحملات) – قراءة بس
npm run test:api:statistics
npx playwright test tests/specs/api/statistics/01-summary.spec.ts
npx playwright test tests/specs/api/statistics/02-summary-customers-total.spec.ts
npx playwright test tests/specs/api/statistics/03-whatsapp.spec.ts
npx playwright test tests/specs/api/statistics/04-top-orders.spec.ts
npx playwright test tests/specs/api/statistics/05-top-carts.spec.ts
npx playwright test tests/specs/api/statistics/06-charts-cart-revenue.spec.ts
npx playwright test tests/specs/api/statistics/07-charts-cart.spec.ts
npx playwright test tests/specs/api/statistics/08-chart-date-filter.spec.ts
npx playwright test tests/specs/api/statistics/09-report-campaign.spec.ts
npx playwright test tests/specs/api/statistics/10-read-report-campaign.spec.ts
npx playwright test tests/specs/api/statistics/11-read-report-missing-field.spec.ts
npx playwright test tests/specs/api/statistics/12-no-token.spec.ts

# Authentication (login، logout، بيانات التاجر والباقة، تعديل البروفايل، الحماية، validation الباسورد) – أي حاجة بتتغير بترجع زي ما كانت
# ⚠️ 01 و 05 بيعملوا login حقيقي (الـ demo بيرفض logins كتير ورا بعض) – 14 و 15 عليهم throttle (~3 في الدقيقة)
npm run test:api:auth
npx playwright test tests/specs/api/auth/01-login.spec.ts
npx playwright test tests/specs/api/auth/02-login-empty-fields.spec.ts
npx playwright test tests/specs/api/auth/03-login-invalid-email-format.spec.ts
npx playwright test tests/specs/api/auth/04-login-wrong-credentials.spec.ts
npx playwright test tests/specs/api/auth/05-logout-revokes-token.spec.ts
npx playwright test tests/specs/api/auth/06-show-merchant.spec.ts
npx playwright test tests/specs/api/auth/07-profile-details.spec.ts
npx playwright test tests/specs/api/auth/08-update-profile.spec.ts
npx playwright test tests/specs/api/auth/09-update-invalid-values.spec.ts
npx playwright test tests/specs/api/auth/10-update-success-message.spec.ts
npx playwright test tests/specs/api/auth/11-protected-status-toggle.spec.ts
npx playwright test tests/specs/api/auth/12-protected-status-invalid.spec.ts
npx playwright test tests/specs/api/auth/13-change-password-validation.spec.ts
npx playwright test tests/specs/api/auth/14-forget-password-invalid-email.spec.ts
npx playwright test tests/specs/api/auth/15-reset-password-invalid-key.spec.ts
npx playwright test tests/specs/api/auth/16-no-token.spec.ts
npx playwright test tests/specs/api/auth/17-error-hides-stack-trace.spec.ts
npx playwright test tests/specs/api/auth/18-whatsapp-status-matches-connection.spec.ts

# سجل العميل (الداشبورد، pagination، تغيير النوع، عميل مش موجود/بتاع تاجر تاني) – قراءة بس
npm run test:api:logs
npx playwright test tests/specs/api/logs/01-customer-log-dashboard.spec.ts
npx playwright test tests/specs/api/logs/02-logs-pagination.spec.ts
npx playwright test tests/specs/api/logs/03-customer-type-logs.spec.ts
npx playwright test tests/specs/api/logs/04-log-missing-customer.spec.ts
npx playwright test tests/specs/api/logs/05-type-logs-missing-customer.spec.ts
npx playwright test tests/specs/api/logs/06-no-token.spec.ts

# الدول والمدن (الليست، pagination، البحث، مدن دولة) – قراءة بس
npm run test:api:locations
npx playwright test tests/specs/api/locations/01-list-countries.spec.ts
npx playwright test tests/specs/api/locations/02-countries-pagination.spec.ts
npx playwright test tests/specs/api/locations/03-list-cities.spec.ts
npx playwright test tests/specs/api/locations/04-filter-cities-by-name.spec.ts
npx playwright test tests/specs/api/locations/05-filter-cities-no-results.spec.ts
npx playwright test tests/specs/api/locations/06-cities-by-country.spec.ts
npx playwright test tests/specs/api/locations/07-cities-missing-country.spec.ts

# تقسيم مجموعة لمجموعات (بعدد المجموعات / بعدد العملاء، validation) – المجموعات بتتمسح بعد التيست
npm run test:api:snapshot
npx playwright test tests/specs/api/snapshot-groups/01-split-by-groups.spec.ts
npx playwright test tests/specs/api/snapshot-groups/02-split-by-customers.spec.ts
npx playwright test tests/specs/api/snapshot-groups/03-missing-method.spec.ts
npx playwright test tests/specs/api/snapshot-groups/04-invalid-method.spec.ts
npx playwright test tests/specs/api/snapshot-groups/05-missing-source-group.spec.ts
npx playwright test tests/specs/api/snapshot-groups/06-num-groups-less-than-2.spec.ts
npx playwright test tests/specs/api/snapshot-groups/07-num-groups-more-than-customers.spec.ts
npx playwright test tests/specs/api/snapshot-groups/08-num-customers-less-than-2.spec.ts
npx playwright test tests/specs/api/snapshot-groups/09-missing-num-groups.spec.ts
npx playwright test tests/specs/api/snapshot-groups/10-no-token.spec.ts

# ويدجت واتساب (عرض، توجل، تعديل، validation) – الويدجت بترجع بقيمها الأصلية
npm run test:api:widget
npx playwright test tests/specs/api/whatsapp-widget/01-get-widget.spec.ts
npx playwright test tests/specs/api/whatsapp-widget/02-toggle-widget.spec.ts
npx playwright test tests/specs/api/whatsapp-widget/03-update-widget.spec.ts
npx playwright test tests/specs/api/whatsapp-widget/04-update-empty-body.spec.ts
npx playwright test tests/specs/api/whatsapp-widget/05-update-invalid-phone.spec.ts
npx playwright test tests/specs/api/whatsapp-widget/06-update-invalid-position.spec.ts
npx playwright test tests/specs/api/whatsapp-widget/07-update-open-chat-without-seconds.spec.ts
npx playwright test tests/specs/api/whatsapp-widget/08-no-token.spec.ts

# إعدادات إلغاء الاشتراك (عرض، توجل، حفظ مفعّل، validation) – الإعدادات بترجع زي ما كانت
npm run test:api:unsubscribe
npx playwright test tests/specs/api/unsubscribe-settings/01-get-settings.spec.ts
npx playwright test tests/specs/api/unsubscribe-settings/02-toggle-settings.spec.ts
npx playwright test tests/specs/api/unsubscribe-settings/03-save-active-settings.spec.ts
npx playwright test tests/specs/api/unsubscribe-settings/04-missing-is-active.spec.ts
npx playwright test tests/specs/api/unsubscribe-settings/05-active-without-text.spec.ts
npx playwright test tests/specs/api/unsubscribe-settings/06-text-without-keyword.spec.ts
npx playwright test tests/specs/api/unsubscribe-settings/07-keyword-not-in-text.spec.ts
npx playwright test tests/specs/api/unsubscribe-settings/08-invalid-keyword.spec.ts
npx playwright test tests/specs/api/unsubscribe-settings/09-active-without-confirmation.spec.ts
npx playwright test tests/specs/api/unsubscribe-settings/10-toggle-incomplete-settings.spec.ts
npx playwright test tests/specs/api/unsubscribe-settings/11-no-token.spec.ts
```

> 🧩 **القوالب:** الأكونت على Meta الرسمي ➜ `14-create-template` بيعمل قالب "Auto Template API …" **قيد المراجعة** ومينفعش يتمسح لحد ما Meta تعتمده.
> التعديل/المسح بيشتغلوا على قوالب **تستات** معتمدة بس (اسمها بيبدأ بـ `Auto Template`) – مفيش قالب حقيقي بيتلمس. المفضلة والـ auto-sync بيرجعوا زي ما كانوا.

> 🐞 بيقعوا أحمر لحد ما يتصلحوا:
> - `customers/17-import-corrupted-file` – ملف xlsx تالف بيرجّع نص الـ exception ومسار السيرفر (BUG-04).
> - `customers/18-import-above-max-size` – ملف 5.5MB بيتقري عادي والحد 5MB مش متطبّق (BUG-05).
> - `message-templates/22-duplicate-template` – التكرار بيرجّع 500 "حدث خطأ أثناء نسخ قالب الرسالة." ومفيش نسخة.
> - `ads-settings/19-create-invalid-trigger-type` – `trigger_type_appear` بقيمة غلط بيتقبل بـ 200.
> - `statistics/03-whatsapp` – بيرجّع 200 و `data.error = "Invalid x-api-key."`.
> - `auth/10-update-success-message` – تعديل البروفايل بيرجّع رسالة "تم تحديث حالة الحماية بنجاح.".
> - `auth/17-error-hides-stack-trace` – رسايل الأخطاء (405/429) فيها exception ومسارات السيرفر والـ trace كامل (debug شغال).
> - `auth/18-whatsapp-status-matches-connection` – `/auth/merchant/show` بيرجّع الواتساب "غير متصل" ورقم null وهو متصل على القناة الرسمية.
> - `unsubscribe-settings/10-toggle-incomplete-settings` – التوجل بيفعّل الإعدادات من غير كلمة مفتاحية ولا رسالة تأكيد (الـ POST بيرفضها).
> - `campaigns/19-delete-missing` – `DELETE /campaign/{id}` لحملة مش موجودة بيرجّع 500 "لا يمكن حذف هذه الحملة." بدل 404.
> - `campaign-categories/07-bulk-delete` – المسح الجماعي بيرجّع 200 والتصنيف بيرجّع 404، بس الليست بيفضل يعرضه فترة بعد المسح (cache مش بيتمسح مع الـ bulk).

> ⚠️ **مش متغطي عن قصد:** `PUT /campaign/run-or-pause` بـ run و `enable-disable` للحملات التلقائية (بيبعتوا رسايل حقيقية ➜ validation بس)، `POST /customers/sync` و `customers/getCustomer` (بيشغّلوا sync من سلة)، الاستيراد الناجح `import-customers` (العملاء مالهمش API مسح)، `evolution/*` و `whatsapp/official/*` و `webhooks` (بيكلموا واتساب / Meta)، `POST /store-countries` (بيشغّل sync jobs من سلة)، `forget-password` بإيميل حقيقي (بيبعت رابط reset)، و `change-password` / `reset-password` الناجحين (بيقفلوا الـ session) ➜ validation بس.

> ⚠️ **الإعلانات:** `13-max-active-ads` بيشغّل إعلانات تست لحظات لحد ما يوصل 4 شغالين (وبعدين بتتمسح). `POST /upload-file-js` بيستبدل ملف JS على السيرفر نفسه ➜ متغطي بـ validation بس (من غير رفع ملف).

---

## 📣 Campaigns

```bash
# الفولدر كله (الحملات + الفلاتر)
npx playwright test tests/specs/campaigns

# إنشاء حملة يدوية
npx playwright test tests/specs/campaigns/manualCampaign.spec.ts

# إنشاء حملة تلقائية
npx playwright test tests/specs/campaigns/autoCampaign.spec.ts
```

### ❌ 📣 Validation (حملة يدوية ببيانات غلط)

```bash
# الفولدر كله
npx playwright test tests/specs/campaigns/manual-validation

# الاسم فاضي / مسافات ➜ "يرجى إدخال اسم الحملة"
npx playwright test tests/specs/campaigns/manual-validation/01-empty-name.spec.ts

# الفاصل بين الرسائل غلط (فاضي / 0 / سالب / كسر / 61)
npx playwright test tests/specs/campaigns/manual-validation/02-invalid-delay.spec.ts

# موعد إرسال في الماضي ➜ الأيام مقفولة
npx playwright test tests/specs/campaigns/manual-validation/03-past-date.spec.ts

# المجموعات من غير اختيار مجموعة
npx playwright test tests/specs/campaigns/manual-validation/04-no-group.spec.ts

# أرقام محددة من غير رقم
npx playwright test tests/specs/campaigns/manual-validation/05-no-phone.spec.ts

# رقم هاتف غلط (ناقص / حروف / طويل) ➜ "يرجى إدخال رقم هاتف صحيح"
npx playwright test tests/specs/campaigns/manual-validation/06-invalid-phone.spec.ts

# نفس الرقم مرتين ➜ "الرقم مضاف مسبقاً"
npx playwright test tests/specs/campaigns/manual-validation/07-duplicate-phone.spec.ts

# من غير قالب ➜ "يرجى اختيار قالب للحملة"
npx playwright test tests/specs/campaigns/manual-validation/08-no-template.spec.ts

# حفظ كمسودة من غير اسم
npx playwright test tests/specs/campaigns/manual-validation/09-draft-empty-name.spec.ts
```

> أي طلب إنشاء للـ API بيتقفل من التيست ➜ مفيش داتا بتتعمل على الأكونت.

### ❌ 📣 Validation (حملة تلقائية ببيانات غلط)

```bash
# الفولدر كله
npx playwright test tests/specs/campaigns/auto-validation

# الاسم فاضي ➜ "اسم الحملة مطلوب"
npx playwright test tests/specs/campaigns/auto-validation/01-empty-name.spec.ts

# من غير حدث ➜ "يجب اختيار الحدث"
npx playwright test tests/specs/campaigns/auto-validation/02-no-event.spec.ts

# الفترة الزمنية سالبة (أيام / ساعات / دقايق)
npx playwright test tests/specs/campaigns/auto-validation/03-negative-delay.spec.ts

# الفترة الزمنية فاضية (أيام / ساعات / دقايق)
npx playwright test tests/specs/campaigns/auto-validation/04-empty-delay.spec.ts

# ساعات أكبر من 23 / دقايق أكبر من 59 ➜ بتتحول صح في الملخص
npx playwright test tests/specs/campaigns/auto-validation/05-delay-conversion.spec.ts

# من غير قالب ➜ "يجب اختيار قالب"
npx playwright test tests/specs/campaigns/auto-validation/06-no-template.spec.ts
```

> أي طلب إنشاء للـ API بيتقفل من التيست ➜ مفيش داتا بتتعمل على الأكونت.

### 🔎 Manual Filters (فلاتر الحملات اليدوية)

```bash
# الفولدر كله
npx playwright test tests/specs/campaigns/manual-filters

# Search
npx playwright test tests/specs/campaigns/manual-filters/01-search.spec.ts

# Status
npx playwright test tests/specs/campaigns/manual-filters/02-status.spec.ts

# Template
npx playwright test tests/specs/campaigns/manual-filters/03-template.spec.ts

# Template status
npx playwright test tests/specs/campaigns/manual-filters/04-template-status.spec.ts

# Group
npx playwright test tests/specs/campaigns/manual-filters/05-group.spec.ts

# Date range
npx playwright test tests/specs/campaigns/manual-filters/06-date-range.spec.ts

# Sorting
npx playwright test tests/specs/campaigns/manual-filters/07-sorting.spec.ts
```

### 🔎 Auto Filters (فلاتر الحملات التلقائية)

```bash
# الفولدر كله
npx playwright test tests/specs/campaigns/auto-filters

# Search
npx playwright test tests/specs/campaigns/auto-filters/01-search.spec.ts

# Status
npx playwright test tests/specs/campaigns/auto-filters/02-status.spec.ts

# Event
npx playwright test tests/specs/campaigns/auto-filters/03-event.spec.ts

# Template status
npx playwright test tests/specs/campaigns/auto-filters/04-template-status.spec.ts

# Date range
npx playwright test tests/specs/campaigns/auto-filters/05-date-range.spec.ts

# Sorting
npx playwright test tests/specs/campaigns/auto-filters/06-sorting.spec.ts
```

---

## 📝 Templates

```bash
# الفولدر كله
npx playwright test tests/specs/templates

# قالب نصي
npx playwright test tests/specs/templates/createTemplate.text.spec.ts

# قالب صورة
npx playwright test tests/specs/templates/createTemplate.image.spec.ts

# قالب فيديو
npx playwright test tests/specs/templates/createTemplate.video.spec.ts

# قالب ملف
npx playwright test tests/specs/templates/createTemplate.file.spec.ts
```

### 🛠️ Templates Manage (معاينة + تعديل + حذف)

```bash
# الفولدر كله (معاينة + تعديل + حذف)
npx playwright test tests/specs/templates/manage

# معاينة القالب + تعديل القالب ➜ إرسال للمراجعة
npx playwright test tests/specs/templates/manage/01-preview-edit.spec.ts

# حذف القالب (السلة الحمرا) + إلغاء الحذف
npx playwright test tests/specs/templates/manage/02-delete.spec.ts

# تيست واحد بالاسم
npx playwright test tests/specs/templates/manage -g "edit template"
npx playwright test tests/specs/templates/manage -g "delete button"
```

> بيشتغلوا على قوالب تست **معتمدة** بس (`Auto Template…` ومش مربوطة بحملة)، لأن القالب الجديد بيبقى "قيد الانتظار" ومينفعش يتعدّل أو يتحذف.
> كل رن بيحذف قالب واحد، والقالب اللي بيتعدّل بيرجع للمراجعة. لو مفيش قالب مناسب التيست بيبقى Skipped لحد ما Meta تعتمد قوالب جديدة.

### ❌ 📝 Validation (إنشاء قالب ببيانات غلط)

```bash
# الفولدر كله
npx playwright test tests/specs/templates/create-validation

# الاسم فاضي ➜ "يرجى إدخال اسم القالب"
npx playwright test tests/specs/templates/create-validation/01-empty-name.spec.ts

# نص الرسالة فاضي ➜ "يرجى إدخال نص الرسالة"
npx playwright test tests/specs/templates/create-validation/02-empty-body.spec.ts

# الاسم والرسالة مسافات بس ➜ مرفوضين
npx playwright test tests/specs/templates/create-validation/03-spaces-only.spec.ts

# Header نص وفاضي ➜ رسالة مفهومة (🐞 Bug)
npx playwright test tests/specs/templates/create-validation/04-empty-header.spec.ts

# Header صورة من غير رفع ملف ➜ رسالة مفهومة (🐞 Bug)
npx playwright test tests/specs/templates/create-validation/05-image-missing.spec.ts

# Header فيديو من غير رفع ملف ➜ رسالة مفهومة (🐞 Bug)
npx playwright test tests/specs/templates/create-validation/06-video-missing.spec.ts

# Header ملف PDF من غير رفع ملف ➜ رسالة مفهومة (🐞 Bug)
npx playwright test tests/specs/templates/create-validation/07-file-missing.spec.ts

# ملف txt مكان صورة ➜ "نوع الملف غير مدعوم"
npx playwright test tests/specs/templates/create-validation/08-image-wrong-type.spec.ts

# ملف txt مكان فيديو ➜ "نوع الملف غير مدعوم"
npx playwright test tests/specs/templates/create-validation/09-video-wrong-type.spec.ts

# ملف txt مكان PDF ➜ "نوع الملف غير مدعوم"
npx playwright test tests/specs/templates/create-validation/10-file-wrong-type.spec.ts

# صورة أكبر من 5 ميجا ➜ "الملف كبير جدًا"
npx playwright test tests/specs/templates/create-validation/11-image-too-large.spec.ts

# فيديو أكبر من 16 ميجا ➜ "الملف كبير جدًا"
npx playwright test tests/specs/templates/create-validation/12-video-too-large.spec.ts

# أقصى عدد حروف (Header 60 / الرسالة 1024 / التذييل 60)
npx playwright test tests/specs/templates/create-validation/13-max-lengths.spec.ts

# متغير مع كلام قليل ➜ "عدد المتغيرات كبير مقارنة بطول الرسالة"
npx playwright test tests/specs/templates/create-validation/14-too-many-variables.spec.ts

# زر من غير نص ➜ مرفوض
npx playwright test tests/specs/templates/create-validation/15-button-empty-text.spec.ts

# زر رابط بقيمة فاضية / مش رابط ➜ رسالة خطأ (🐞 Bug)
npx playwright test tests/specs/templates/create-validation/16-button-invalid-url.spec.ts

# اسم موجود بالفعل ➜ 422
npx playwright test tests/specs/templates/create-validation/17-duplicate-name.spec.ts
```

> أي طلب إنشاء للـ API بيتقفل من التيست ➜ مفيش داتا بتتعمل على الأكونت. (ما عدا 17: السيرفر بيرفض الاسم المكرر)

---

## 📢 Ads

```bash
npx playwright test tests/specs/ads/createAd.spec.ts
```

### ❌ 📢 Validation (إنشاء إعلان ببيانات غلط)

```bash
# الفولدر كله
npx playwright test tests/specs/ads/create-validation

# من غير صورة ➜ "صورة الإعلان مطلوبة"
npx playwright test tests/specs/ads/create-validation/01-no-image.spec.ts

# ملف txt مكان الصورة ➜ مش بيتقبل (🐞 Bug)
npx playwright test tests/specs/ads/create-validation/02-image-wrong-type.spec.ts

# صورة أكبر من 2 ميجا ➜ رسالة الحجم
npx playwright test tests/specs/ads/create-validation/03-image-too-large.spec.ts

# محتوى الإعلان فاضي (العنوان / النص / الزر)
npx playwright test tests/specs/ads/create-validation/04-content-empty.spec.ts

# صفحة الإتمام فاضية (العنوان / النص / كود الخصم)
npx playwright test tests/specs/ads/create-validation/05-completion-empty.spec.ts

# ظهور الإعلان فاضي (الثواني / عدد مرات الغلق)
npx playwright test tests/specs/ads/create-validation/06-appearance-empty.spec.ts
```

> أي طلب إنشاء للـ API بيتقفل من التيست ➜ مفيش داتا بتتعمل على الأكونت.

### 🔎 Ads Filters (فلاتر الإعلانات + البحث)

```bash
# الفولدر كله
npx playwright test tests/specs/ads/filters

# Search
npx playwright test tests/specs/ads/filters/01-search.spec.ts

# الكل
npx playwright test tests/specs/ads/filters/02-all.spec.ts

# مفعّلة
npx playwright test tests/specs/ads/filters/03-active.spec.ts

# غير مفعّلة
npx playwright test tests/specs/ads/filters/04-inactive.spec.ts
```

---

## 👥 Customers

```bash
# رفع عملاء من Excel: الافتراضي 20 عميل (10 ذكر + 10 انثي)
npx playwright test tests/specs/customers/uploadCustomers.spec.ts

# عدد تاني (من 2 لـ 200، نصهم ذكر ونصهم انثي) – PowerShell
$env:CUSTOMERS_COUNT="50"; npx playwright test tests/specs/customers/uploadCustomers.spec.ts
Remove-Item Env:CUSTOMERS_COUNT
```

> الأسماء `Auto Customer <stamp>_M01` (ذكر) و `Auto Customer <stamp>_F01` (انثي). النوع بيتكتب "ذكر" أو "انثي" بس.
> بعد الرفع التيست بيدوّر بالـ stamp
> ويتأكد من العدد الكلي ونوع كل عميل. العملاء دول **مش بيتمسحوا** في التنضيف التلقائي، فبيفضلوا على الحساب.

### ❌ 👥 Validation (رفع ملف عملاء غلط)

```bash
# الفولدر كله
npx playwright test tests/specs/customers/upload-validation

# من غير ملف ➜ زرار تأكيد مقفول
npx playwright test tests/specs/customers/upload-validation/01-no-file.spec.ts

# ملف من غير أعمدة القالب (csv / txt) ➜ "رؤوس الأعمدة الناقصة"
npx playwright test tests/specs/customers/upload-validation/02-wrong-columns.spec.ts

# ملف xlsx تالف ➜ رسالة مفهومة (🐞 Bug)
npx playwright test tests/specs/customers/upload-validation/03-corrupted-file.spec.ts

# ملف فاضي (0 KB) ➜ 422
npx playwright test tests/specs/customers/upload-validation/04-empty-file.spec.ts

# ملف أكبر من 5MB ➜ مرفوض بسبب الحجم (🐞 Bug)
npx playwright test tests/specs/customers/upload-validation/05-above-max-size.spec.ts

# إلغاء بعد اختيار ملف ➜ مفيش رفع
npx playwright test tests/specs/customers/upload-validation/06-cancel.spec.ts
```

> الملفات الغلط بتوصل للسيرفر وهو اللي بيرفضها، ومفيش فيها أي عميل ➜ مفيش حد بيتضاف.

### 🔎 Customers Filters (فلاتر العملاء + البحث)

```bash
# الفولدر كله
npx playwright test tests/specs/customers/filters

# Search (اسم العميل / رقم الهاتف)
npx playwright test tests/specs/customers/filters/01-search.spec.ts

# العملاء (نوع العميل)
npx playwright test tests/specs/customers/filters/02-customer-type.spec.ts

# تاريخ آخر تعديل
npx playwright test tests/specs/customers/filters/03-date-range.spec.ts

# الحملات
npx playwright test tests/specs/customers/filters/04-campaign.spec.ts

# النوع (ذكر / أنثى)
npx playwright test tests/specs/customers/filters/05-gender.spec.ts

# الترتيب الزمني
npx playwright test tests/specs/customers/filters/06-sorting.spec.ts

# أكتر من فلتر مع بعض
npx playwright test tests/specs/customers/filters/07-combined.spec.ts
```

### 👥 Customer Groups (تاب المجموعات – البحث + إنشاء مجموعة)

> كل مجموعة التيست بيعملها بتتحذف في الآخر أوتوماتيك.

```bash
# الفولدر كله (ورا بعض)
npm run test:customers:groups

# Search – اسم موجود
npx playwright test tests/specs/customers/groups/01-search-existing-name.spec.ts

# Search – جزء من الاسم
npx playwright test tests/specs/customers/groups/02-search-partial-name.spec.ts

# Search – UPPER / lower
npx playwright test tests/specs/customers/groups/03-search-case-insensitive.spec.ts

# Search – اسم مش موجود (لا توجد بيانات)
npx playwright test tests/specs/customers/groups/04-search-no-results.spec.ts

# Search – مسح البحث
npx playwright test tests/specs/customers/groups/05-search-clear.spec.ts

# Search – النص في الـ URL
npx playwright test tests/specs/customers/groups/06-search-url.spec.ts

# Search – نص فيه مسافة (🐞 Bug – التيست بيقع لحد ما يتصلح)
npx playwright test tests/specs/customers/groups/07-search-name-with-space.spec.ts

# إنشاء مجموعة جديدة
npx playwright test tests/specs/customers/groups/08-create-group.spec.ts

# إنشاء – الاسم فاضي / مسافات (حفظ مقفول)
npx playwright test tests/specs/customers/groups/09-create-empty-name.spec.ts

# إنشاء – إلغاء
npx playwright test tests/specs/customers/groups/10-create-cancel.spec.ts

# إنشاء – علامة X
npx playwright test tests/specs/customers/groups/11-create-close-icon.spec.ts

# إنشاء – اسم مكرر (422)
npx playwright test tests/specs/customers/groups/12-create-duplicate-name.spec.ts
```

---

## 💬 WhatsApp Widget (واتساب ودجت)

```bash
# الفولدر كله – الفايلات ورا بعض (--workers=1) عشان ما يبوّظوش بعض
npx playwright test tests/specs/whatsapp-widget --workers=1

# تعديل محتوى الرسائل (العنوان + الترحيب + الافتراضية) ➜ حفظ ➜ يرجّع القديم
npx playwright test tests/specs/whatsapp-widget/01-update-content.spec.ts

# العنوان الرئيسي أقل من 5 حروف ➜ خطأ
npx playwright test tests/specs/whatsapp-widget/02-main-title-validation.spec.ts

# رقم الواتساب فاضي ➜ خطأ
npx playwright test tests/specs/whatsapp-widget/03-phone-validation.spec.ts

# تخصيص المظهر (موقع + حجم + إزاحة + لون) ➜ حفظ ➜ يرجّع القديم
npx playwright test tests/specs/whatsapp-widget/04-appearance.spec.ts

# التفاعل (عند التمرير + عند الخمول + عدد الثواني) ➜ حفظ ➜ يرجّع القديم
npx playwright test tests/specs/whatsapp-widget/05-interaction.spec.ts

# إيقاف الودجت ➜ حفظ ➜ يرجّع القديم
npx playwright test tests/specs/whatsapp-widget/06-deactivate.spec.ts

# المعاينة بتتحدث لايف وإنت بتكتب (من غير حفظ)
npx playwright test tests/specs/whatsapp-widget/07-live-preview.spec.ts

# رفع صورة شعار الأيقونة ➜ حفظ ➜ يرفع الشعار الأصلي تاني
npx playwright test tests/specs/whatsapp-widget/08-logo-upload.spec.ts
```

> ⚠️ شغّل كل فايل لوحده. `01` و`04` و`05` و`06` و`08` بيغيّروا إعدادات الودجت فعلًا، وبيرجّعوها للقيم الأصلية في آخر التيست حتى لو التيست فشل.

---

## ⚙️ Settings (الإعدادات)

```bash
# الفولدر كله – الفايلات ورا بعض (--workers=1) عشان ما يبوّظوش بعض
npx playwright test tests/specs/settings --workers=1

# تغيير كلمة السر – تغيير ناجح (الحالي ➜ جديد ➜ يرجع للحالي)
npx playwright test tests/specs/settings/change-password/01-change-password.spec.ts

# الحقول فاضية ➜ "هذا الحقل مطلوب"
npx playwright test tests/specs/settings/change-password/02-empty-fields.spec.ts

# التأكيد مش مطابق للجديدة
npx playwright test tests/specs/settings/change-password/03-mismatch-confirmation.spec.ts

# الباسوورد الحالي غلط ➜ 422
npx playwright test tests/specs/settings/change-password/04-wrong-current-password.spec.ts

# إلغاء
npx playwright test tests/specs/settings/change-password/05-cancel.spec.ts
```

> ⚠️ شغّل كل فايل لوحده. `01` بيغيّر باسوورد الأكونت فعلًا وبعدين يرجّعه للقديم. لو اتشغّل مع الفايلات التانية في نفس الوقت، اللوجين بتاعها هيفشل. لو الرجوع فشل، الباسوورد المؤقت بيتطبع في رسالة الخطأ.

---

## 💳 Wallet (المحفظة – أكونت المحفظة)

> كل التستات دي بتشتغل على **أكونت المحفظة** (`walletUser` في `tests/testdata/testdata.json`)، على بيئة الـ **dev** (`https://dev.sallamaat.com`)، والحملات بتستخدم القالب `test123`، والحملات اليدوية بتتبعت على **أرقام محددة** ➜ الرقم `recipientPhone` (`+201210374619`) بس.
> 🛑 الأمان: "متابعة للدفع" عمره ما بيوصل للسيرفر (مفيش شحن حقيقي)، وإنشاء / تفعيل الحملات بيتمنع في كل التستات ما عدا اللي مكتوب جنبها إنها بتعمل حاجة حقيقية.
> 🧪 "رصيد محاكاة" = التيست بيعدّل رد `/api/wallet/show` بس (الرصيد الحقيقي مش بيتغير).

```bash
# الفولدر كله – الفايلات ورا بعض (--workers=1)
npm run test:wallet
```

### 👛 صفحة المحفظة

```bash
# الفولدر كله
npm run test:wallet:view

# الكروت التلاتة = الـ API
npx playwright test tests/specs/wallet/wallet-view/01-summary-cards.spec.ts

# الرصيد = المضاف − المخصوم (ومش سالب)
npx playwright test tests/specs/wallet/wallet-view/02-balance-equation.spec.ts

# آخر المعاملات (5 بالكتير + من الأحدث للأقدم)
npx playwright test tests/specs/wallet/wallet-view/03-recent-transactions.spec.ts

# آخر المعاملات = أحدث 5 في السجل الكامل
npx playwright test tests/specs/wallet/wallet-view/04-recent-match-full-log.spec.ts

# رصيد الهيدر = الرصيد المتاح + بيفتح المحفظة
npx playwright test tests/specs/wallet/wallet-view/05-header-balance.spec.ts

# عرض جميع المعاملات ➜ السجل
npx playwright test tests/specs/wallet/wallet-view/06-view-all-link.spec.ts

# شحن المحفظة ➜ صفحة الشحن
npx playwright test tests/specs/wallet/wallet-view/07-top-up-button.spec.ts
```

### ➕ شحن المحفظة

```bash
# الفولدر كله
npm run test:wallet:topup

# المبلغ فاضي ➜ "يرجى إدخال مبلغ الشحن."
npx playwright test tests/specs/wallet/top-up/01-empty-amount.spec.ts

# المبلغ = 0 ➜ "يرجى إدخال مبلغ شحن صحيح."
npx playwright test tests/specs/wallet/top-up/02-zero-amount.spec.ts

# مبلغ سالب
npx playwright test tests/specs/wallet/top-up/03-negative-amount.spec.ts

# حروف بدل أرقام
npx playwright test tests/specs/wallet/top-up/04-letters-amount.spec.ts

# كسور عشرية (10.55) مقبولة
npx playwright test tests/specs/wallet/top-up/05-decimal-amount.spec.ts

# ملخص الشحن (المبلغ + العملة + الرصيد المضاف)
npx playwright test tests/specs/wallet/top-up/06-summary-matches-amount.spec.ts

# مبلغ أكبر من الحد الأقصى (🐞 Bug – التيست بيقع لحد ما يتصلح)
npx playwright test tests/specs/wallet/top-up/07-above-max-amount.spec.ts

# إلغاء ➜ المحفظة من غير شحن
npx playwright test tests/specs/wallet/top-up/08-cancel.spec.ts

# تعذر بدء الدفع ➜ رسالة الخطأ ومفيش شحن
npx playwright test tests/specs/wallet/top-up/09-start-payment-failure.spec.ts
```

### 🧾 سجل المعاملات

```bash
# الفولدر كله
npm run test:wallet:transactions

# الإجماليات = الـ API = صفحة المحفظة
npx playwright test tests/specs/wallet/transactions/01-summary-totals.spec.ts

# إجمالي الشحن = الناجحة بس
npx playwright test tests/specs/wallet/transactions/02-topup-total-success-only.spec.ts

# الترتيب الافتراضي (آخر تحديث – الأحدث الأول)
npx playwright test tests/specs/wallet/transactions/03-default-sort.spec.ts

# من الأقدم للأحدث
npx playwright test tests/specs/wallet/transactions/04-sort-oldest-first.spec.ts

# ترتيب حسب تاريخ الإنشاء
npx playwright test tests/specs/wallet/transactions/05-sort-by-created.spec.ts

# بحث بجزء من مرجع الدفع
npx playwright test tests/specs/wallet/transactions/06-search-payment-reference.spec.ts

# بحث من غير نتايج ➜ "لا توجد نتائج مطابقة"
npx playwright test tests/specs/wallet/transactions/07-search-no-results.spec.ts

# مسح البحث
npx playwright test tests/specs/wallet/transactions/08-search-clear.spec.ts

# نوع المعاملة: شحن المحفظة
npx playwright test tests/specs/wallet/transactions/09-filter-type-topup.spec.ts

# نوع المعاملة: خصم الحملات
npx playwright test tests/specs/wallet/transactions/10-filter-type-campaign.spec.ts

# فلتر نوع الحملة يظهر مع خصم الحملات بس (🐞 Bug)
npx playwright test tests/specs/wallet/transactions/11-campaign-type-visibility.spec.ts

# اختيارات تصفية الحالة (الحالات الأربعة)
npx playwright test tests/specs/wallet/transactions/12-status-options.spec.ts

# الحالة: ناجحة
npx playwright test tests/specs/wallet/transactions/13-filter-status-success.spec.ts

# الحالة: قيد المراجعة (ومش داخلة في الإجمالي) – 🐞 BUG-06: الكارت مكتوب عليه "قيد المعالجة"
npx playwright test tests/specs/wallet/transactions/14-filter-status-pending.spec.ts

# الفترة الزمنية: النهارده بس
npx playwright test tests/specs/wallet/transactions/15-date-range-today.spec.ts

# فترة فاضية ➜ "لا توجد معاملات مسجلة" + إجماليات صفر (🐞 Bug)
npx playwright test tests/specs/wallet/transactions/16-date-range-empty.spec.ts

# أيام المستقبل مقفولة في الكاليندر (🐞 Bug)
npx playwright test tests/specs/wallet/transactions/17-future-date-disabled.spec.ts

# كارت الشحن (كل البيانات)
npx playwright test tests/specs/wallet/transactions/18-topup-card-fields.spec.ts

# أكتر من فلتر مع بعض + مسح الكل
npx playwright test tests/specs/wallet/transactions/19-combined-filters-clear-all.spec.ts
```

### 📣 الحملات اليدوية بالمحفظة

```bash
# الفولدر كله (ورا بعض)
npm run test:wallet:manual

# نافذة تأكيد التشغيل (الرصيد / المستلمين / السعر / التكلفة المتوقعة)
npx playwright test tests/specs/wallet/manual-campaigns/01-confirm-dialog.spec.ts

# التكلفة المتوقعة مع كل العملاء
npx playwright test tests/specs/wallet/manual-campaigns/02-confirm-cost-all-recipients.spec.ts

# إلغاء من نافذة التأكيد
npx playwright test tests/specs/wallet/manual-campaigns/03-confirm-cancel.spec.ts

# حفظ كمسودة ➜ مفيش خصم ولا كارد (بتعمل مسودة حقيقية وبتحذفها)
npx playwright test tests/specs/wallet/manual-campaigns/04-save-draft-no-deduction.spec.ts

# رصيد صفر ➜ نافذة رصيد غير كافٍ (🧪 رصيد محاكاة)
npx playwright test tests/specs/wallet/manual-campaigns/05-insufficient-balance-dialog.spec.ts

# رصيد 49.99 ➜ ممنوع البدء (🧪)
npx playwright test tests/specs/wallet/manual-campaigns/06-balance-below-price.spec.ts

# رصيد 50.00 = سعر رسالة ➜ مسموح (🧪)
npx playwright test tests/specs/wallet/manual-campaigns/07-balance-equals-price.spec.ts

# رصيد 50.00 مع أكتر من عميل ➜ مسموح (🧪 🐞 Bug)
npx playwright test tests/specs/wallet/manual-campaigns/08-balance-one-message-many-recipients.spec.ts

# رصيد غير كافٍ ➜ إلغاء (البيانات محفوظة) (🧪)
npx playwright test tests/specs/wallet/manual-campaigns/09-insufficient-cancel.spec.ts

# رصيد غير كافٍ ➜ حفظ كمسودة (🧪 – بتعمل مسودة حقيقية وبتحذفها)
npx playwright test tests/specs/wallet/manual-campaigns/10-insufficient-save-draft.spec.ts

# رصيد غير كافٍ ➜ شحن المحفظة (🧪)
npx playwright test tests/specs/wallet/manual-campaigns/11-insufficient-top-up-redirect.spec.ts

# رصيد غير كافٍ ➜ Auto-save للفورم من غير مسودة (🧪)
npx playwright test tests/specs/wallet/manual-campaigns/12-insufficient-autosave.spec.ts

# 💸 إرسال حقيقي لعميل واحد والخصم 50.00 ج.م (بيصرف فلوس – محتاج ALLOW_SPEND=1)
$env:ALLOW_SPEND="1"; npx playwright test tests/specs/wallet/manual-campaigns/13-send-deducts-balance.spec.ts

# 💳 رصيد غير كافٍ ➜ شحن المحفظة ➜ عملية شحن حقيقية (50 ج.م) لحد صفحة الدفع في Shopify (🧪 – مش بيدفع، بيسيب شحنة "قيد المعالجة")
npx playwright test tests/specs/wallet/manual-campaigns/14-insufficient-top-up-payment.spec.ts
```

### ⚡ الحملات التلقائية بالمحفظة

```bash
# الفولدر كله (ورا بعض)
npm run test:wallet:auto

# نافذة تأكيد التشغيل (السعر / الرصيد / التنبيه)
npx playwright test tests/specs/wallet/auto-campaigns/01-confirm-dialog.spec.ts

# إلغاء من نافذة التأكيد
npx playwright test tests/specs/wallet/auto-campaigns/02-confirm-cancel.spec.ts

# رصيد صفر ➜ نافذة رصيد غير كافٍ (🧪)
npx playwright test tests/specs/wallet/auto-campaigns/03-insufficient-balance-dialog.spec.ts

# التفعيل مبيخصمش (تفعيل حقيقي – والحملة بتتوقف في الآخر)
npx playwright test tests/specs/wallet/auto-campaigns/04-activate-no-deduction.spec.ts
```

> ⚠️ `13-send-deducts-balance` هو التيست الوحيد اللي بيصرف فلوس (50.00 ج.م كل رن)، ومن غير `ALLOW_SPEND=1` بيبقى **Skipped**. شيل المتغير بعدها: `Remove-Item Env:ALLOW_SPEND`.

---

## 💬 WhatsApp Chats (محادثات WhatsApp Official – dev)

> على بيئة الـ **dev** بأكونت المحفظة (`walletUser`). تغطية الريكويرمنت حالة بحالة: [tests/specs/whatsapp-chats/README.md](tests/specs/whatsapp-chats/README.md)
>
> 🛑 مفيش رسالة واتساب حقيقية بتتبعت في الرن العادي: الإرسال في تستات الـ UI محاكاة. تستات `@spend` (11) بتبعت رسالة حقيقية لرقم التستات بس، وSkipped من غير `ALLOW_SPEND=1`.
>
> 📱 لازم يكون فيه محادثة مع رقم التستات (`recipientPhone`). لو مفيش، ابعت من الموبايل رسالة لرقم المتجر.

```bash
# الكل (136 ملف)
npm run test:chats

# الواجهة بس / الـ API بس
npm run test:chats:ui
npm run test:chats:api
```

```powershell
# الإرسال الحقيقي (رسالة لكل تيست على رقم التستات)
$env:ALLOW_SPEND="1"; npx playwright test tests/specs/whatsapp-chats --grep "@spend"; Remove-Item Env:ALLOW_SPEND
```

### 🖥️ محادثات واتساب – UI

```bash
# فتح الصفحة من القايمة (UC-1 خطوة 1 و 4)
npx playwright test tests/specs/whatsapp-chats/ui/01-page-opens.spec.ts

# حالة الاتصال والرقم وآخر تحديث ناجح = الـ API (UC-1 خطوة 2)
npx playwright test tests/specs/whatsapp-chats/ui/02-connection-status.spec.ts

# بيانات كل محادثة في القائمة = الـ API (UC-1 خطوة 6)
npx playwright test tests/specs/whatsapp-chats/ui/03-list-item-data.spec.ts

# عميل من غير اسم ➜ رقمه بيظهر مكان الاسم (UC-1 خطوة 6)
npx playwright test tests/specs/whatsapp-chats/ui/04-customer-without-name.spec.ts

# عدد الرسائل غير المقروءة منفصل عن عدد المحادثات غير المقروءة (UC-1 خطوة 5)
npx playwright test tests/specs/whatsapp-chats/ui/05-unread-counters.spec.ts

# تبويب "غير مقروءة" بيعرض غير المقروءة بس، و"الكل" بيرجّع الكل (UC-1 خطوة 4 و 7)
npx playwright test tests/specs/whatsapp-chats/ui/06-unread-tab.spec.ts

# البحث بالاسم وبجزء من الرقم (UC-1 خطوة 7)
npx playwright test tests/specs/whatsapp-chats/ui/07-search.spec.ts

# بحث من غير نتايج ➜ "لا توجد نتائج." و"مسح الكل" بيرجّع القائمة (Alternative 3)
npx playwright test tests/specs/whatsapp-chats/ui/08-search-no-results.spec.ts

# فلتر حالة النافذة: داخل / خارج (UC-1 خطوة 7)
npx playwright test tests/specs/whatsapp-chats/ui/09-window-filter.spec.ts

# فلتر المؤرشفة، والمؤرشفة مش بتظهر في "الكل" (UC-1 خطوة 7)
npx playwright test tests/specs/whatsapp-chats/ui/10-archived-filter.spec.ts

# مفيش محادثات خالص ➜ "لا توجد محادثات." (Alternative 4)
npx playwright test tests/specs/whatsapp-chats/ui/11-empty-state.spec.ts

# النزول في القائمة بيحمّل باقي المحادثات
npx playwright test tests/specs/whatsapp-chats/ui/12-load-more-conversations.spec.ts

# فتح محادثة: الاسم والرقم وحالة النافذة والوقت المتبقي (UC-1 خطوة 8)
npx playwright test tests/specs/whatsapp-chats/ui/13-open-conversation.spec.ts

# سجل الرسائل = الـ API: الترتيب (الأقدم فوق) والمحتوى والوقت والحالة (UC-1 خطوة 8)
npx playwright test tests/specs/whatsapp-chats/ui/14-messages-match-api.spec.ts

# كل حالات الرسالة الصادرة بتظهر بالاسم الصح، والواردة من غير حالة (UC-1: مؤشر حالة الرسالة)
npx playwright test tests/specs/whatsapp-chats/ui/15-message-statuses.spec.ts

# تفاصيل الرسالة: الحالة وأوقاتها، ومن غير وقت قراءة لو حدث القراءة موصلش (UC-1 خطوة 10)
npx playwright test tests/specs/whatsapp-chats/ui/16-message-details.spec.ts

# تفاصيل رسالة فاشلة: وقت الفشل وسببه وكود الخطأ (UC-1: تفاصيل الرسالة)
npx playwright test tests/specs/whatsapp-chats/ui/17-failed-message-details.spec.ts

# تحميل مرفق من المحادثة (UC-1: عارض المرفق)
npx playwright test tests/specs/whatsapp-chats/ui/18-attachment-download.spec.ts

# مرفق مش راضي يتحمّل ➜ رسالة على المرفق بس، وباقي المحادثة سليمة (Alternative 9)
npx playwright test tests/specs/whatsapp-chats/ui/19-attachment-failed.spec.ts

# تحميل الرسائل الأقدم لما نطلع لفوق (UC-1: سجل الرسائل)
npx playwright test tests/specs/whatsapp-chats/ui/20-load-older-messages.spec.ts

# لينك محادثة مش موجودة ➜ "تعذر عرض المحادثة حاليا" (Alternative 10)
npx playwright test tests/specs/whatsapp-chats/ui/21-unavailable-conversation.spec.ts

# فشل تحميل الرسائل ➜ رسالة + "إعادة المحاولة" بترجّع الرسائل (Alternative 9)
npx playwright test tests/specs/whatsapp-chats/ui/22-messages-load-failure.spec.ts

# فتح محادثة غير مقروءة بيخليها مقروءة ويقلل العداد (UC-1 خطوة 9)
npx playwright test tests/specs/whatsapp-chats/ui/23-open-marks-read.spec.ts

# "تحديد كغير مقروءة" (UC-1 خطوة 14)
npx playwright test tests/specs/whatsapp-chats/ui/24-mark-unread.spec.ts

# أرشفة وإلغاء أرشفة على الـ backend الحقيقي (UC-1 خطوة 14 و 17)
npx playwright test tests/specs/whatsapp-chats/ui/25-archive-unarchive.spec.ts

# فشل الأرشفة ➜ رسالة خطأ والمحادثة تفضل مكانها
npx playwright test tests/specs/whatsapp-chats/ui/26-action-failure.spec.ts

# لوحة تفاصيل العميل = الـ API، وقفلها (UC-1: معلومات العميل)
npx playwright test tests/specs/whatsapp-chats/ui/27-customer-details.spec.ts

# رقم مش عميل في المتجر ➜ "لا توجد بيانات متاحة لهذا العميل"
npx playwright test tests/specs/whatsapp-chats/ui/28-customer-without-data.spec.ts

# الحساب غير متصل: المحادثات بتفضل ظاهرة والإرسال مقفول و"إعادة الاتصال" ظاهر (Alternative 1)
npx playwright test tests/specs/whatsapp-chats/ui/29-disconnected.spec.ts

# تعذر التحديث: آخر بيانات محفوظة بتفضل + رسالة + "إعادة المحاولة" (Alternative 2)
npx playwright test tests/specs/whatsapp-chats/ui/30-refresh-failed.spec.ts

# خارج نافذة الـ 24 ساعة: الرسالة الحرة والمرفقات مقفولين والقالب متاح (UC-1 خطوة 11 / Alternative 5)
npx playwright test tests/specs/whatsapp-chats/ui/31-window-closed.spec.ts

# النافذة خلصت والتاجر بيكتب: الإرسال بيقف والنص مش بيضيع (Alternative 6)
npx playwright test tests/specs/whatsapp-chats/ui/32-window-expires-while-typing.spec.ts

# السيرفر بيرفض الإرسال لأن النافذة خلصت لحظة التنفيذ (UC-2 Alternative 2)
npx playwright test tests/specs/whatsapp-chats/ui/33-window-expired-on-send.spec.ts

# رسالة جديدة بتظهر في المحادثة المفتوحة من غير reload (UC-1 خطوة 15 و 16 / Alternative 7)
npx playwright test tests/specs/whatsapp-chats/ui/34-new-message-live.spec.ts

# رسالة جديدة بتطلّع المحادثة لأول القائمة وتزوّد العداد (UC-1 خطوة 15)
npx playwright test tests/specs/whatsapp-chats/ui/35-new-message-reorders-list.spec.ts

# حالة الرسالة بتتحدث لوحدها: تم الإرسال ➜ التسليم ➜ القراءة، ومن غير تكرار (UC-2 Alternative 9)
npx playwright test tests/specs/whatsapp-chats/ui/36-status-updates-live.spec.ts

# زرار الإرسال مقفول لو الرسالة فاضية أو مسافات بس (UC-2 خطوة 7)
npx playwright test tests/specs/whatsapp-chats/ui/37-send-disabled-empty.spec.ts

# إرسال رسالة نصية (الإرسال نفسه محاكاة) (UC-2 خطوة 6 ➜ 11)
npx playwright test tests/specs/whatsapp-chats/ui/38-send-text.spec.ts

# إضافة Emoji للرسالة (UC-2: Emoji Picker)
npx playwright test tests/specs/whatsapp-chats/ui/39-emoji.spec.ts

# نص أطول من 4096 حرف ➜ تنبيه بالعدد والإرسال مقفول (UC-2 خطوة 7)
npx playwright test tests/specs/whatsapp-chats/ui/40-text-too-long.spec.ts

# نوع ملف مش مدعوم ➜ "نوع الملف غير مدعوم." ومش بيترفق (UC-2 Alternative 5)
npx playwright test tests/specs/whatsapp-chats/ui/41-unsupported-file.spec.ts

# صورة أكبر من 5 ميجا ➜ "حجم الملف يتجاوز الحد المسموح." (UC-2 Alternative 5)
npx playwright test tests/specs/whatsapp-chats/ui/42-file-too-large.spec.ts

# إرسال ملف مع وصف (الإرسال نفسه محاكاة) (UC-2 خطوة 6)
npx playwright test tests/specs/whatsapp-chats/ui/43-send-attachment.spec.ts

# إزالة المرفق قبل الإرسال
npx playwright test tests/specs/whatsapp-chats/ui/44-remove-attachment.spec.ts

# نتيجة الإرسال مش معروفة: "غير مؤكد"، ومفيش إعادة تلقائية (UC-2 Alternative 7)
npx playwright test tests/specs/whatsapp-chats/ui/45-send-unconfirmed.spec.ts

# الضغط المتكرر أثناء الإرسال ➜ طلب واحد بس (UC-2: Sending indicator)
npx playwright test tests/specs/whatsapp-chats/ui/46-no-double-send.spec.ts

# "إعادة الإرسال" لرسالة فاشلة (UC-1 / UC-2: زرار إعادة الإرسال)
npx playwright test tests/specs/whatsapp-chats/ui/47-resend-failed.spec.ts

# قايمة القوالب المعتمدة والبحث فيها (UC-2 خطوة 13)
npx playwright test tests/specs/whatsapp-chats/ui/48-template-list.spec.ts

# مفيش قوالب معتمدة ➜ رسالة + الرجوع للمحادثة (UC-2 Alternative 3)
npx playwright test tests/specs/whatsapp-chats/ui/49-no-templates.spec.ts

# معاينة القالب ببيانات العميل الفعلية (UC-2 خطوة 16)
npx playwright test tests/specs/whatsapp-chats/ui/50-template-preview.spec.ts

# متغير ناقص في بيانات العميل ➜ التاجر لازم يكمّله قبل الإرسال (UC-2 خطوة 17)
npx playwright test tests/specs/whatsapp-chats/ui/51-template-missing-values.spec.ts

# إرسال قالب والنافذة مقفولة (الإرسال نفسه محاكاة) (UC-2 خطوة 19 ➜ 21)
npx playwright test tests/specs/whatsapp-chats/ui/52-send-template.spec.ts

# القالب بقى مش معتمد قبل الإرسال ➜ مرفوض برسالة واضحة (UC-2 Alternative 4)
npx playwright test tests/specs/whatsapp-chats/ui/53-template-no-longer-approved.spec.ts

# محادثة على رقم واتساب قديم: قراءة بس ومفيش إرسال
npx playwright test tests/specs/whatsapp-chats/ui/54-other-number-read-only.spec.ts

# إرسال نص حقيقي من الصفحة لرقم التستات (UC-2 كاملة)
npx playwright test tests/specs/whatsapp-chats/ui/55-send-text-real.spec.ts
```

### 🔌 محادثات واتساب – API

```bash
# GET /conversations/summary (UC-1 خطوة 2 و 5)
npx playwright test tests/specs/whatsapp-chats/api/01-summary.spec.ts

# قائمة المحادثات (UC-1 خطوة 6)
npx playwright test tests/specs/whatsapp-chats/api/02-list.spec.ts

# الترتيب حسب آخر رسالة، الأحدث الأول (Business Rules)
npx playwright test tests/specs/whatsapp-chats/api/03-sorting.spec.ts

# محادثة واحدة بس لكل رقم (Business Rules: منع السجلات المكررة)
npx playwright test tests/specs/whatsapp-chats/api/04-no-duplicate-conversations.spec.ts

# تبويب "غير مقروءة": غير المقروءة بس، ومن غير المؤرشفة (Business Rules)
npx playwright test tests/specs/whatsapp-chats/api/05-unread-tab.spec.ts

# فلتر نافذة الـ 24 ساعة: open / closed (UC-1 خطوة 7)
npx playwright test tests/specs/whatsapp-chats/api/06-window-filter.spec.ts

# البحث بالاسم أو الرقم، ولو جزء منه (UC-1: "يدعم البحث الجزئي")
npx playwright test tests/specs/whatsapp-chats/api/07-search.spec.ts

# بحث من غير نتايج ➜ list فاضية (Alternative 3)
npx playwright test tests/specs/whatsapp-chats/api/08-search-no-results.spec.ts

# قيم فلاتر غلط ➜ 422 برسالة واضحة
npx playwright test tests/specs/whatsapp-chats/api/09-invalid-filters.spec.ts

# الـ pagination: عدد العناصر في الصفحة، وصفحة بعد الآخر ➜ فاضية
npx playwright test tests/specs/whatsapp-chats/api/10-pagination.spec.ts

# محادثة مش موجودة ➜ 404 "تعذر عرض المحادثة حاليا" (Alternative 10)
npx playwright test tests/specs/whatsapp-chats/api/11-missing-conversation.spec.ts

# سجل الرسائل: الأحدث الأول ومن غير تكرار (UC-1 خطوة 8)
npx playwright test tests/specs/whatsapp-chats/api/12-messages.spec.ts

# تحميل الرسائل الأقدم: before = next_before (UC-1: "تحميل الرسائل الأقدم عند الحاجة")
npx playwright test tests/specs/whatsapp-chats/api/13-messages-paging.spec.ts

# limit غلط في سجل الرسائل ➜ 422
npx playwright test tests/specs/whatsapp-chats/api/14-messages-invalid-limit.spec.ts

# أوقات حالات الرسالة منطقية (UC-1 خطوة 10)
npx playwright test tests/specs/whatsapp-chats/api/15-message-status-timeline.spec.ts

# الرسالة الفاشلة معاها كود الخطأ من Meta ووقت الفشل (UC-1 / UC-2 Alternative 6)
npx playwright test tests/specs/whatsapp-chats/api/16-failed-message-error.spec.ts

# تحميل مرفق: الملف بيرجع بنفس الحجم، ومن غير توكن ➜ 401
npx playwright test tests/specs/whatsapp-chats/api/17-media-download.spec.ts

# تفاصيل العميل وسجل طلباته (UC-1: لوحة معلومات العميل)
npx playwright test tests/specs/whatsapp-chats/api/18-customer-details.spec.ts

# تحديد كغير مقروءة / مقروءة وتحديث العداد (UC-1 خطوة 9 و 14)
npx playwright test tests/specs/whatsapp-chats/api/19-read-unread.spec.ts

# أرشفة وإلغاء الأرشفة (UC-1 خطوة 14 و 17)
npx playwright test tests/specs/whatsapp-chats/api/20-archive.spec.ts

# الأرشفة مش بتمسح سجل الرسائل (Business Rules)
npx playwright test tests/specs/whatsapp-chats/api/21-archive-keeps-messages.spec.ts

# المؤرشفة مش بتظهر في "غير مقروءة" ولا بتتحسب في العداد (Business Rules)
npx playwright test tests/specs/whatsapp-chats/api/22-archived-not-in-unread.spec.ts

# القوالب المتاحة للإرسال معتمدة بس (UC-2 خطوة 13)
npx playwright test tests/specs/whatsapp-chats/api/23-templates-approved.spec.ts

# البحث عن قالب بالاسم (UC-2 خطوة 13)
npx playwright test tests/specs/whatsapp-chats/api/24-templates-search.spec.ts

# معاينة القالب ببيانات العميل الفعلية (UC-2 خطوة 16)
npx playwright test tests/specs/whatsapp-chats/api/25-template-preview.spec.ts

# قالب مش متاح: المعاينة 404 والإرسال 409 (UC-2 Alternative 4)
npx playwright test tests/specs/whatsapp-chats/api/26-template-unavailable.spec.ts

# رسالة نصية غلط ➜ 422 ومفيش إرسال (UC-2 خطوة 7)
npx playwright test tests/specs/whatsapp-chats/api/27-text-validation.spec.ts

# مرفق غلط ➜ مرفوض ومفيش رسالة بتتسجل (UC-2 Alternative 5)
npx playwright test tests/specs/whatsapp-chats/api/28-media-validation.spec.ts

# إرسال قالب من غير اختيار قالب ➜ 422
npx playwright test tests/specs/whatsapp-chats/api/29-template-validation.spec.ts

# إرسال لمحادثة مش موجودة ➜ 404
npx playwright test tests/specs/whatsapp-chats/api/30-send-missing-conversation.spec.ts

# إعادة الإرسال: رسالة مش موجودة 404، ومن غير client_message_id ➜ 422 (UC-2: إعادة الإرسال)
npx playwright test tests/specs/whatsapp-chats/api/31-resend-validation.spec.ts

# GET /updates: التغيير بيوصل للصفحة من غير reload (UC-1 خطوة 16)
npx playwright test tests/specs/whatsapp-chats/api/32-updates.spec.ts

# GET /updates بـ cursor غلط ➜ 422
npx playwright test tests/specs/whatsapp-chats/api/33-updates-invalid-cursor.spec.ts

# من غير توكن ➜ 401 على كل الـ endpoints
npx playwright test tests/specs/whatsapp-chats/api/34-no-token.spec.ts

# إرسال نص حقيقي لرقم التستات (UC-2 خطوة 9 ➜ 11)
npx playwright test tests/specs/whatsapp-chats/api/35-send-text-real.spec.ts

# إرسال قالب حقيقي، والقالب مش بيمدد نافذة الـ 24 ساعة (UC-2 Business Rules)
npx playwright test tests/specs/whatsapp-chats/api/36-send-template-real.spec.ts

# GET /conversations/{uuid}: تفاصيل المحادثة = نفس بياناتها في القائمة (valid)
npx playwright test tests/specs/whatsapp-chats/api/37-conversation-details-match-list.spec.ts

# البحث بالرقم بأي شكل بيكتبه التاجر (valid)
npx playwright test tests/specs/whatsapp-chats/api/38-search-phone-formats.spec.ts

# فلتر فاضي = من غير فلتر (valid)
npx playwright test tests/specs/whatsapp-chats/api/39-empty-filters.spec.ts

# كذا فلتر مع بعض ➜ لازم كلهم يتطبقوا (valid)
npx playwright test tests/specs/whatsapp-chats/api/40-combined-filters.spec.ts

# أقل وأكبر حجم صفحة مسموح: 1 و 100 (boundary – valid)
npx playwright test tests/specs/whatsapp-chats/api/41-page-size-boundaries.spec.ts

# رقم أو حجم صفحة غلط ➜ 422 (invalid)
npx playwright test tests/specs/whatsapp-chats/api/42-invalid-pagination.spec.ts

# الصفحات ورا بعض = القائمة كلها، من غير تكرار ولا فقد (valid)
npx playwright test tests/specs/whatsapp-chats/api/43-pages-do-not-overlap.spec.ts

# فلتر مش معروف أو نوعه غلط ➜ 422 (invalid)
npx playwright test tests/specs/whatsapp-chats/api/44-invalid-filter-types.spec.ts

# طول نص البحث: 100 حرف مقبول و 101 مرفوض (boundary)
npx playwright test tests/specs/whatsapp-chats/api/45-search-length.spec.ts

# SQL / HTML / رموز في البحث ➜ نص عادي: مفيش 500 ومفيش محادثات بترجع (security)
npx playwright test tests/specs/whatsapp-chats/api/46-search-injection.spec.ts

# ID محادثة شكله غلط (مش UUID) ➜ 404 مش 500 (invalid)
npx playwright test tests/specs/whatsapp-chats/api/47-malformed-conversation-id.spec.ts

# أقل وأكبر limit لسجل الرسائل: 1 و 100 (boundary – valid)
npx playwright test tests/specs/whatsapp-chats/api/48-messages-limit-boundaries.spec.ts

# limit سالب / نص / كسر / أول قيمة فوق الحد ➜ 422 (invalid)
npx playwright test tests/specs/whatsapp-chats/api/49-messages-limit-types.spec.ts

# before غلط ➜ 422 (invalid)
npx playwright test tests/specs/whatsapp-chats/api/50-messages-invalid-before.spec.ts

# آخر سجل الرسائل: مفيش أقدم ➜ list فاضية و has_more = false (valid)
npx playwright test tests/specs/whatsapp-chats/api/51-messages-history-end.spec.ts

# آخر رسالة في القائمة = أحدث رسالة في السجل (valid)
npx playwright test tests/specs/whatsapp-chats/api/52-last-message-matches-history.spec.ts

# تحميل مرفق مش موجود ➜ 404 مش 500 (invalid)
npx playwright test tests/specs/whatsapp-chats/api/53-media-unavailable.spec.ts

# سجل طلبات العميل: البيانات والصفحات (valid)
npx playwright test tests/specs/whatsapp-chats/api/54-orders-pagination.spec.ts

# صفحات غلط في سجل الطلبات ➜ 422 (invalid)
npx playwright test tests/specs/whatsapp-chats/api/55-orders-invalid-pagination.spec.ts

# next_page_url لازم يحافظ على حجم الصفحة (paginate)
npx playwright test tests/specs/whatsapp-chats/api/56-next-page-link.spec.ts

# صفحات القوالب من غير تكرار، وصفحة بعد الآخر ➜ فاضية (valid)
npx playwright test tests/specs/whatsapp-chats/api/57-templates-pagination.spec.ts

# باراميترز غلط في قائمة القوالب ➜ 422 (invalid)
npx playwright test tests/specs/whatsapp-chats/api/58-templates-invalid-params.spec.ts

# بحث القوالب: الحروف الكبيرة والصغيرة زي بعض، والـ % حرف عادي مش wildcard
npx playwright test tests/specs/whatsapp-chats/api/59-templates-search-special.spec.ts

# معاينة من غير قيم / بقيمة فاضية / بمتغير مش موجود ➜ بيانات العميل الافتراضية (valid)
npx playwright test tests/specs/whatsapp-chats/api/60-preview-default-values.spec.ts

# معاينة قالب ببيانات غلط (invalid)
npx playwright test tests/specs/whatsapp-chats/api/61-preview-invalid.spec.ts

# نفس العملية مرتين ورا بعض ➜ نفس النتيجة ومفيش error ولا عداد بيزيد مرتين (idempotency)
npx playwright test tests/specs/whatsapp-chats/api/62-repeated-actions.spec.ts

# العدادات واحدة في summary و updates، وتساوي عدد تبويب غير المقروءة (valid)
npx playwright test tests/specs/whatsapp-chats/api/63-counters-consistency.spec.ts

# نص الرسالة نوعه غلط أو ناقص، أو JSON مكسور ➜ 422 ومفيش إرسال (invalid)
npx playwright test tests/specs/whatsapp-chats/api/64-text-invalid-types.spec.ts

# client_message_id غلط ➜ 422 في كل أنواع الإرسال (invalid)
npx playwright test tests/specs/whatsapp-chats/api/65-invalid-client-message-id.spec.ts

# template_id غلط ➜ 422 ومفيش إرسال (invalid)
npx playwright test tests/specs/whatsapp-chats/api/66-template-invalid-id.spec.ts

# مرفق مبعوت كنص مش ملف ➜ 422، ومرفق لمحادثة مش موجودة ➜ 404 (invalid)
npx playwright test tests/specs/whatsapp-chats/api/67-media-invalid-request.spec.ts

# إعادة إرسال بـ ID غلط (invalid)
npx playwright test tests/specs/whatsapp-chats/api/68-resend-invalid-id.spec.ts

# GET /updates: أول طلب، و cursor قديم جدًا (valid)
npx playwright test tests/specs/whatsapp-chats/api/69-updates-cursor.spec.ts

# cursor صفر / سالب / تاريخ / SQL ➜ 422 (invalid)
npx playwright test tests/specs/whatsapp-chats/api/70-updates-invalid-cursor-types.spec.ts

# توكن غلط ➜ 401 ومفيش بيانات بترجع (security)
npx playwright test tests/specs/whatsapp-chats/api/71-invalid-token.spec.ts

# باقي الـ endpoints من غير توكن ➜ 401 (تكملة 34)
npx playwright test tests/specs/whatsapp-chats/api/72-no-token-other-endpoints.spec.ts

# من غير توكن ومن غير Accept: application/json ➜ لازم 401
npx playwright test tests/specs/whatsapp-chats/api/73-no-token-without-accept-header.spec.ts

# HTTP method غلط ➜ 405 (invalid)
npx playwright test tests/specs/whatsapp-chats/api/74-wrong-method.spec.ts

# رد الـ 405 ماينفعش يكشف تفاصيل السيرفر (security)
npx playwright test tests/specs/whatsapp-chats/api/75-wrong-method-hides-stack-trace.spec.ts

# إرسال كتير ورا بعض ➜ 429 برسالة واضحة (security)
npx playwright test tests/specs/whatsapp-chats/api/76-send-rate-limit.spec.ts

# نصوص صحيحة بتتحفظ زي ما اتكتبت: 4096 حرف (الحد الأقصى)، و Emoji وسطور و HTML (valid)
npx playwright test tests/specs/whatsapp-chats/api/77-send-text-boundary-real.spec.ts

# نفس الطلب 3 مرات في نفس اللحظة (double click) ➜ رسالة واحدة بس (race condition)
npx playwright test tests/specs/whatsapp-chats/api/78-send-parallel-duplicates-real.spec.ts

# ملف فاضي، أو ملف نص متسمّي .png ➜ لازم يترفض (invalid)
npx playwright test tests/specs/whatsapp-chats/api/79-media-fake-content-real.spec.ts

# رسالة حرة بعد انتهاء الـ 24 ساعة ➜ السيرفر لازم يرفضها (UC-2 Alternative 1)
npx playwright test tests/specs/whatsapp-chats/api/80-text-window-closed-real.spec.ts

# إعادة إرسال رسالة وصلت فعلًا، أو رسالة واردة ➜ لازم تترفض (invalid)
npx playwright test tests/specs/whatsapp-chats/api/81-resend-not-allowed-real.spec.ts
```

---

## 🚀 الأداء (JMeter)

> محتاج Java و JMeter 5.6.3. الأوامر دي بتتكتب في **PowerShell** من فولدر المشروع. التفاصيل في `README.md`.

### 🧰 التجهيز (مرة واحدة)

```powershell
# ملف بيانات الدخول (وبعدين اكتب فيه الإيميل والباسوورد، سطر لكل حساب)
Copy-Item performance/users.example.csv performance/users.csv

# تسجيل الـ endpoints (لازم قبل أول Load / Stress): لف على الصفحات وبعدين اقفل المتصفح
node performance/capture-endpoints.js

# لو JMeter مش في المسار الافتراضي (Downloads)
$env:JMETER="C:\path\to\jmeter.bat"
```

### 💨 Smoke (اتأكد إن كله شغال قبل أي حمل)

```powershell
# الافتراضي: user واحد، 3 لفات، rampup ثانية
.\performance\run.bat

# [users] [loops] [rampup-seconds]
.\performance\run.bat 5 5 30
```

### 📈 Load (عدد ثابت من المستخدمين لمدة معينة + البحث والفلاتر)

```powershell
# الافتراضي: 5 users، 5 دقايق، rampup 60 ثانية
.\performance\load.bat

# [users] [minutes] [rampup-seconds]
.\performance\load.bat 5 10 60
```

### 🔥 Stress (المستخدمين بيزيدوا على مراحل لحد ما السيستم يقع)

```powershell
# الافتراضي: 5 users كل مرحلة، 6 مراحل (لحد 30)، دقيقتين للمرحلة، يقف لو الأخطاء عدّت 10%
.\performance\stress.bat

# [users-per-step] [steps] [step-seconds] [max-errors-%]
# المثال: 10 ➜ 20 ➜ ... ➜ 80 user، دقيقتين لكل مرحلة، يقف عند أكتر من 10% أخطاء
.\performance\stress.bat 10 8 120 10
```

> لو وقف لوحده هيكتب `STRESS STOP: ...% errors with N active users`، والرقم N ده نقطة الانهيار. أقصى ذروة 300 user.

### ✍️ CRUD (إنشاء مجموعة ➜ بحث ➜ حذف)

```powershell
# الافتراضي: user واحد، 3 لفات
.\performance\crud.bat

# [users 1-3] [loops 1-20]
.\performance\crud.bat 3 20

# إنشاء حملة (مسودات بس، من غير إرسال) وحذفها: مستخدمين (أقصى 10)، لفات (أقصى 20)، ramp-up
.\performance\campaign.bat 3 5 5
```

> بيعمل مجموعات اسمها `PERF_...` وبيمسح اللي عمله بس. لو الرن اتقطع، دوّر على `PERF_` في المجموعات وامسحها.

### 🔑 Login تحت الحمل

```powershell
# الافتراضي: 3 users، rampup 60 ثانية
.\performance\login.bat

# [users] [rampup-seconds]
.\performance\login.bat 5 100
```

### 🌐 سرعة الصفحة في المتصفح (Page Speed)

```powershell
# الافتراضي: 3 مرات لكل صفحة
node performance/page-speed.js

# [مرات لكل صفحة 1-10]
node performance/page-speed.js 5
```

### 🧭 رحلة مستخدم كاملة (المستخدم بياخد قد إيه يلف على الموقع كله)

```powershell
# لفة واحدة: دخول ➜ الرئيسية ➜ العملاء ➜ بحث ➜ المجموعات ➜ الحملات اليدوية ➜ التلقائية ➜ القوالب ➜ صندوق الإعلان ➜ الودجت ➜ الإعدادات
node performance/user-journey.js

# [عدد اللفات 1-5] [ثواني بين اللفات، أقل حاجة 30]
node performance/user-journey.js 3 90

# تشوف المتصفح وهو شغال
$env:HEADED="1"; node performance/user-journey.js
```

> بيطبع وقت كل خطوة ووقت الدورة الكاملة، والريبورت في `performance/results/user-journey-<الوقت>.html`. كله قراءة بس، ومن غير المحفظة.
> كل لفة بلوجين جديد، والمنصة بترفض اللوجين المتكرر ➜ لو ظهر `Login failed` استنى دقيقتين.
>
> وقت الدورة **تحت الحمل**: في ريبورت `load.bat` شوف سطر `00 Full cycle (all pages, no think time)` = وقت لفة كاملة على كل الـ APIs لكل user.

### ⚙️ إضافات لأي أمر JMeter

```powershell
# من غير ما الريبورت يفتح لوحده
$env:NO_OPEN="1"; .\performance\load.bat

# تمرير خيارات زيادة لـ JMeter (مثال: بيئة API تانية)
$env:JMETER_EXTRA="-Japi=api.demo.sallamaat.com"; .\performance\stress.bat

# إلغاء المتغيرات
Remove-Item Env:NO_OPEN, Env:JMETER_EXTRA -ErrorAction SilentlyContinue
```

> النتايج في `performance/results/<التاريخ-الوقت>-<النوع>/`، والريبورت `report/index.html`. نتيجة Page Speed في `performance/results/page-speed-<الوقت>.html`.
>
> ⛔ وقّف بـ `Ctrl+C` لو الأخطاء عدّت 5% أو ظهر 429 / 500 / 503.
>
> ⚠️ على البيئة التجريبية بس، ومتزوّدش الحمل من غير موافقة المسؤولين عنها. الـ smoke بيعمل لوجين لكل user، والموقع بيرفض logins كتير ورا بعض.

---

## ⚙️ إضافات تحطها في آخر أي أمر

| الإضافة | بتعمل إيه |
|---|---|
| `--headed` | البراوزر يظهر (هو أصلًا ظاهر افتراضيًا) |
| `--debug` | تمشي خطوة بخطوة بالـ Inspector |
| `--ui` | واجهة Playwright التفاعلية |
| `-g "اسم التست"` | تشغل تست واحد بالاسم بس |
| `--reporter=line` | لوج أقصر في التيرمنال |
| `--repeat-each=3` | تكرر التست 3 مرات |
| `--workers=1` | التستات تمشي ورا بعض مش مع بعض |

**مثال:**
```bash
npx playwright test tests/specs/campaigns/auto-filters/02-status.spec.ts -g "status filter lists" --debug
```

---

## 🖥️ متغيرات التشغيل (PowerShell)

```powershell
# من غير ما البراوزر يظهر
$env:HEADLESS="1"; npx playwright test tests/specs/campaigns/auto-filters

# Response أطول في التيرمنال (الافتراضي 1200 حرف)
$env:API_LOG_BODY="100000"; npx playwright test tests/specs/campaigns/auto-filters/01-search.spec.ts

# إظهار الباسوورد والتوكن في اللوج
$env:SHOW_SECRETS="1"; npx playwright test tests/specs/auth/login.spec.ts

# العربي بالشكل الأصلي (لو التيرمنال بتاعك بيدعم العربي من نفسه)
$env:ARABIC_RAW="1"; npx playwright test tests/specs/customers/uploadCustomers.spec.ts
```

> المتغيرات دي بتفضل شغالة في نفس نافذة التيرمنال. عشان تلغيها:
> `Remove-Item Env:HEADLESS, Env:API_LOG_BODY, Env:SHOW_SECRETS, Env:ARABIC_RAW -ErrorAction SilentlyContinue`

---

## 🧾 الداتا اللي بتتطبع في التيرمنال

- **تستات الأكشن** (create حملة / قالب / إعلان / رفع عملاء): بيتطبع **الداتا اللي التيست عملها بس**
  - طلب الأكشن نفسه (POST / PUT / DELETE) بالـ Payload والـ Response كاملين
  - الملفات اللي بتتحمل
  - العناصر الجديدة بس من أي list بعد الأكشن
  - أي request فشل (4xx / 5xx)
- **تستات الفلاتر**: بيتطبع كل request بنتايجه (عشان تشوف الفلتر رجّع إيه)
- عايز كل الـ APIs في تيست أكشن؟ غيّر `enableApiLogging()` لـ `enableApiLogging({ newOnly: false })`

---

## ☁️ تشغيل على GitHub Actions (CI/CD)

- **لوحده:** مع كل push أو PR على `main` بيشتغل **Smoke** (`@smoke`).
- **كل ليلة:** الـ Regression الليلي **متوقف**، بيشتغل يدوي بس (لترجيعه: سطرين `schedule` في `.github/workflows/playwright.yml`).
- **يدوي:** من GitHub: **Actions ← Playwright Tests ← Run workflow**، واختار **suite**:
  `smoke` (الأساسيات) أو `regression` (كل التستات) أو `bugs` (البجز المعروفة بس).
  وفي خانة المسار اكتب المسار من الأوامر اللي فوق (من غير `npx playwright test`)، أو سيبها فاضية.
- رن واحد بس في نفس الوقت (الأكونتات مشتركة)، والتنضيف بيشتغل في آخر كل رن.

| عايز تشغّل | اكتب في الخانة |
|---|---|
| الكل | *(فاضي)* |
| Auth | `tests/specs/auth` |
| Login UI | `tests/specs/auth/login.spec.ts` |
| Login API | `tests/specs/auth/login.api.spec.ts` |
| API كله | `tests/specs/api` |
| API – مجموعات العملاء | `tests/specs/api/customer-groups` |
| API – العملاء | `tests/specs/api/customers` |
| API – قوالب الرسائل | `tests/specs/api/message-templates` |
| API – الإعلانات | `tests/specs/api/ads-settings` |
| API – الإحصائيات | `tests/specs/api/statistics` |
| API – Authentication | `tests/specs/api/auth` |
| API – سجل العميل | `tests/specs/api/logs` |
| API – الدول والمدن | `tests/specs/api/locations` |
| API – تقسيم المجموعات | `tests/specs/api/snapshot-groups` |
| API – ويدجت واتساب | `tests/specs/api/whatsapp-widget` |
| API – إلغاء الاشتراك | `tests/specs/api/unsubscribe-settings` |
| الحملات كلها | `tests/specs/campaigns` |
| حملة يدوية | `tests/specs/campaigns/manualCampaign.spec.ts` |
| حملة تلقائية | `tests/specs/campaigns/autoCampaign.spec.ts` |
| فلاتر الحملات اليدوية | `tests/specs/campaigns/manual-filters` |
| فلاتر الحملات التلقائية | `tests/specs/campaigns/auto-filters` |
| القوالب كلها | `tests/specs/templates` |
| إدارة القوالب | `tests/specs/templates/manage` |
| الإعلانات | `tests/specs/ads` |
| فلاتر الإعلانات | `tests/specs/ads/filters` |
| العملاء | `tests/specs/customers` |
| فلاتر العملاء | `tests/specs/customers/filters` |
| مجموعات العملاء (بحث + إنشاء) | `tests/specs/customers/groups` |
| واتساب ودجت (كله) | `tests/specs/whatsapp-widget` |
| واتساب ودجت (تعديل المحتوى) | `tests/specs/whatsapp-widget/01-update-content.spec.ts` |
| الإعدادات (تغيير كلمة السر كله) | `tests/specs/settings` |
| تغيير كلمة السر (ناجح) | `tests/specs/settings/change-password/01-change-password.spec.ts` |
| المحفظة كلها (أكونت المحفظة) | `tests/specs/wallet` |
| محادثات واتساب (UI + API) | `tests/specs/whatsapp-chats` |
| سجل المعاملات | `tests/specs/wallet/transactions` |
| الحملات بالمحفظة (يدوية) | `tests/specs/wallet/manual-campaigns` |
| ملف معين | `tests/specs/customers/filters/04-campaign.spec.ts` |

> على الـ CI الفايلات بتشتغل ورا بعض أصلًا (`workers: 1`)، فواتساب ودجت والإعدادات آمنين هناك.
> ممكن تكتب أكتر من مسار بمسافة بينهم، مثال: `tests/specs/ads tests/specs/customers`
> التقرير بيتحمّل من آخر الرن في Artifacts باسم `playwright-report`.
> تستات المحفظة (وفيها جزء من الـ Smoke) محتاجة secrets أكونت المحفظة: `TEST_WALLET_EMAIL` و`TEST_WALLET_PASSWORD` و`TEST_WALLET_PHONE` – ومن غيرهم الرن بيقف من الأول. تيست الإرسال الحقيقي (`13-send-deducts-balance`) بيبقى Skipped على الـ CI. والرقم اللي الحملات اليدوية بتتبعت عليه: `TEST_WALLET_PHONE`.

---

## 📊 التقرير

```bash
npx playwright show-report
```
