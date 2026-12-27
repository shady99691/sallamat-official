// بيحكم على نتيجة رن JMeter: نجاح / فشل حسب حدود (thresholds) ثابتة.
// التشغيل: node check-results.js <فولدر النتايج أو data.jtl>
//   (الـ bat files بتشغّله لوحدها في الآخر – NO_CHECK=1 ➜ يتلغي)
//
// الحدود (تتغير بـ environment variables):
//   PERF_MAX_ERROR_PCT  نسبة الأخطاء القصوى لكل الطلبات             (افتراضي 1  %)
//   PERF_MAX_P95_MS     أقصى 95th percentile لكل الطلبات              (افتراضي 3000 ms)
//   PERF_MAX_P95_EP_MS  أقصى 95th percentile لأي endpoint لوحده        (افتراضي 5000 ms)
//
// الطلبات بس اللي بتتحسب (HTTP samples). الـ Transactions (زي "00 Full cycle") بتتطبع للعلم بس.
// النتيجة بتتكتب في thresholds.txt جوه فولدر النتايج، والـ exit code = 1 لو أي حد اتعدّى.
const fs = require('fs');
const path = require('path');

const LIMITS = {
    errorPct: Number(process.env.PERF_MAX_ERROR_PCT ?? 1),
    p95: Number(process.env.PERF_MAX_P95_MS ?? 3000),
    p95PerEndpoint: Number(process.env.PERF_MAX_P95_EP_MS ?? 5000),
};

const arg = process.argv[2];
if (!arg) {
    console.error('Usage: node check-results.js <results-folder | data.jtl>');
    process.exit(2);
}
const jtl = fs.existsSync(arg) && fs.statSync(arg).isDirectory() ? path.join(arg, 'data.jtl') : arg;
if (!fs.existsSync(jtl)) {
    console.error(`JTL not found: ${jtl}`);
    process.exit(2);
}

/** ملف CSV كامل ➜ سجلات. القيمة اللي جوه "..." ممكن يبقى فيها فواصل أو "" أو سطور جديدة
 *  (رسالة فشل الـ assertion بتتكتب على كذا سطر، فمينفعش نقسم الملف سطر سطر) */
function parseCsv(text) {
    const records = [];
    let row = [];
    let cur = '';
    let quoted = false;
    const endRow = () => {
        row.push(cur);
        if (row.length > 1 || row[0] !== '') records.push(row);
        row = [];
        cur = '';
    };
    for (let i = 0; i < text.length; i++) {
        const ch = text[i];
        if (quoted) {
            if (ch === '"' && text[i + 1] === '"') { cur += '"'; i++; }
            else if (ch === '"') quoted = false;
            else cur += ch;
        } else if (ch === '"') quoted = true;
        else if (ch === ',') { row.push(cur); cur = ''; }
        else if (ch === '\n') endRow();
        else if (ch !== '\r') cur += ch;
    }
    endRow();
    return records;
}

const percentile = (sorted, p) => (sorted.length ? sorted[Math.min(sorted.length - 1, Math.ceil((p / 100) * sorted.length) - 1)] : 0);

const [header = [], ...records] = parseCsv(fs.readFileSync(jtl, 'utf8'));
const col = (name) => header.indexOf(name);
const [iElapsed, iLabel, iSuccess, iMsg, iType] = ['elapsed', 'label', 'success', 'responseMessage', 'dataType'].map(col);
if ([iElapsed, iLabel, iSuccess].some((i) => i < 0)) {
    console.error(`Unexpected JTL header: ${header.join(',')}`);
    process.exit(2);
}

const samples = new Map();      // label ➜ { times[], errors }
const transactions = new Map();
for (const v of records) {
    const isTransaction = (v[iMsg] ?? '').startsWith('Number of samples in transaction') || (iType >= 0 && v[iType] === '' && /transaction/i.test(v[iMsg] ?? ''));
    const bucket = isTransaction ? transactions : samples;
    const label = v[iLabel];
    if (!bucket.has(label)) bucket.set(label, { times: [], errors: 0 });
    const row = bucket.get(label);
    row.times.push(Number(v[iElapsed]));
    if (v[iSuccess] !== 'true') row.errors++;
}

const stats = (rows) => {
    const times = rows.flatMap((r) => r.times).sort((a, b) => a - b);
    const errors = rows.reduce((n, r) => n + r.errors, 0);
    return {
        count: times.length,
        errorPct: times.length ? (errors / times.length) * 100 : 0,
        avg: times.length ? Math.round(times.reduce((a, b) => a + b, 0) / times.length) : 0,
        p95: percentile(times, 95),
        max: times.at(-1) ?? 0,
    };
};

const overall = stats([...samples.values()]);
const perLabel = [...samples.entries()].map(([label, r]) => ({ label, ...stats([r]) })).sort((a, b) => b.p95 - a.p95);
const perTx = [...transactions.entries()].map(([label, r]) => ({ label, ...stats([r]) }));

const failures = [];
if (overall.count === 0) failures.push('No HTTP samples in the JTL');
if (overall.errorPct > LIMITS.errorPct) failures.push(`Error rate ${overall.errorPct.toFixed(2)}% > ${LIMITS.errorPct}%`);
if (overall.p95 > LIMITS.p95) failures.push(`Overall p95 ${overall.p95} ms > ${LIMITS.p95} ms`);
for (const r of perLabel) {
    if (r.p95 > LIMITS.p95PerEndpoint) failures.push(`"${r.label}" p95 ${r.p95} ms > ${LIMITS.p95PerEndpoint} ms`);
}

const fmt = (r) => `${String(r.count).padStart(6)}  ${r.errorPct.toFixed(2).padStart(6)}%  ${String(r.avg).padStart(6)}  ${String(r.p95).padStart(6)}  ${String(r.max).padStart(6)}  ${r.label}`;
const report = [
    `JTL: ${jtl}`,
    `Limits: errors <= ${LIMITS.errorPct}%  |  p95 <= ${LIMITS.p95} ms  |  p95 per endpoint <= ${LIMITS.p95PerEndpoint} ms`,
    '',
    ' count  errors     avg     p95     max  label',
    fmt({ ...overall, label: 'ALL REQUESTS' }),
    ...perLabel.slice(0, 10).map(fmt),
    ...(perLabel.length > 10 ? [`   … ${perLabel.length - 10} more endpoints`] : []),
    ...(perTx.length ? ['', 'Transactions (info only):', ...perTx.map(fmt)] : []),
    '',
    failures.length ? `RESULT: FAILED\n  - ${failures.join('\n  - ')}` : 'RESULT: PASSED',
].join('\n');

console.log(`\n${report}\n`);
fs.writeFileSync(path.join(path.dirname(jtl), 'thresholds.txt'), report + '\n');
process.exit(failures.length ? 1 : 0);
