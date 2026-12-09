# أوامر الرن – Sallamat

انسخ الأمر اللي عايزه وشغله في التيرمنال من فولدر المشروع.

---

## 🔁 كل التستات

```bash
npx playwright test
```

---

## 🏷️ Smoke / Regression / Bugs (Tags)

| Tag | يعني إيه |
|---|---|
| `@smoke` | الأساسيات (10 تستات – حوالي دقيقتين): لوجين، بحث الحملات/العملاء/الإعلانات، المحفظة والشحن والسجل ونوافذ تأكيد الحملات. مفيش إرسال ولا داتا جديدة |
| `@bug` | تستات البجز المعروفة – بتقع أحمر لحد ما البج يتصلح |
| `@spend` | بيصرف فلوس حقيقية (Skipped من غير `ALLOW_SPEND=1`) |
| `@payment` | بيبدأ عملية شحن حقيقية لحد صفحة Shopify (مش بيدفع) |

```bash
# Smoke (الأساسيات)
npm run test:smoke

# Regression (كل التستات)
npm run test:regression

# البجز المعروفة بس
npm run test:bugs

# كل التستات ما عدا البجز المعروفة
npm run test:no-bugs

# أي Tag مع أي فولدر
npx playwright test tests/specs/wallet --grep @smoke
```

## 🌐 البيئات

المشروع كله على **demo**، وفولدر المحفظة (`tests/specs/wallet`) بس على **dev** – الروابط في `tests/utils/env.ts`.

```powershell
# المشروع على بيئة تانية
$env:BASE_URL="https://dev.sallamaat.com"; npx playwright test tests/specs/customers

# المحفظة على بيئة تانية
$env:WALLET_BASE_URL="https://demo.sallamaat.com"; npx playwright test tests/specs/wallet
```

## 🧹 تنضيف الداتا (لوحده في آخر كل رن)

في آخر أي رن الـ `cleanupReporter` بيمسح داتا التستات من الأكونت اللي اتستخدم في الرن ده بس:
مسودات الحملات اليدوية، والحملات التلقائية (بيوقفها ويمسحها)، ومجموعات العملاء.
بيلمس بس الحاجات اللي اسمها بيبدأ بـ `Auto Campaign` / `AutoGroup` / `Auto Group` / `Wallet` / `Bug evidence` وفيه timestamp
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

## 📣 Campaigns

```bash
# الفولدر كله (الحملات + الفلاتر)
npx playwright test tests/specs/campaigns

# إنشاء حملة يدوية
npx playwright test tests/specs/campaigns/manualCampaign.spec.ts

# إنشاء حملة تلقائية
npx playwright test tests/specs/campaigns/autoCampaign.spec.ts
```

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

---

## 📢 Ads

```bash
npx playwright test tests/specs/ads/createAd.spec.ts
```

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
# رفع عملاء من Excel (بيطبع Payload / Preview / Response كاملين)
npx playwright test tests/specs/customers/uploadCustomers.spec.ts
```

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

> كل التستات دي بتشتغل على **أكونت المحفظة** (`walletUser` في `tests/testdata/testdata.json`)، على بيئة الـ **dev** (`https://dev.sallamaat.com`)، والحملات بتستخدم القالب `MESSGAE`، والحملات اليدوية بتتبعت على **أرقام محددة** ➜ الرقم `recipientPhone` (`+201210374619`) بس.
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

# الحالة: قيد المعالجة (ومش داخلة في الإجمالي)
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

## 🚀 الأداء (JMeter)

> محتاج Java و JMeter 5.6.3. الأوامر دي بتتكتب في **PowerShell** من فولدر المشروع. التفاصيل في `README.md`.

```powershell
# مرة واحدة: ملف بيانات الدخول (وبعدين اكتب فيه الإيميل والباسوورد)
Copy-Item performance/users.example.csv performance/users.csv

# لو JMeter مش في المسار الافتراضي (Downloads)
$env:JMETER="C:\path\to\jmeter.bat"

# Smoke – الافتراضي: user واحد، 3 لفات، rampup ثانية
.\performance\run.bat

# Smoke – [users] [loops] [rampup-seconds]
.\performance\run.bat 5 5 30

# تسجيل الـ endpoints (لازم قبل أول رن حمل): لف على الصفحات وبعدين اقفل المتصفح
node performance/capture-endpoints.js

# Load – الافتراضي: 5 users، 5 دقايق، rampup 60 ثانية
.\performance\load.bat

# Load – [users] [minutes] [rampup-seconds]
.\performance\load.bat 5 10 60

# من غير ما الريبورت يفتح لوحده
$env:NO_OPEN="1"; .\performance\load.bat
```

> النتايج في `performance/results/<التاريخ-الوقت>/`، والريبورت `report/index.html`.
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
//  asmaa_fadel@azzrk.com   هنا لو  هنشتغل  اتوميت كامبين 
//123456789