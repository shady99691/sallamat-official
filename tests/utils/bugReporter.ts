import fs from 'fs';
import path from 'path';
import type { FullConfig, Reporter, Suite, TestCase } from '@playwright/test/reporter';
import { BASE_URL, WALLET_BASE_URL } from './env';

/**
 * بيسجّل كل تيست وقع في آخر الرن (BUG_REPORT=1 بس – بيتفعّل من npm run test:all):
 *   bug-reports/runs/<التاريخ>/README.md + ملف وسكرين شوت لكل وقعة
 *
 * - "بجز معروفة":   تستات @bug
 * - "محتاج مراجعة": أي تيست تاني وقع – ممكن بج جديد وممكن مشكلة في الرن (لوجين اترفض، نت، داتا اتغيرت)
 */
const clean = (s: string) => s.replace(/\u001b\[[0-9;]*m/g, '').trim();
const cell = (s: string) => s.replace(/\|/g, '\\|').replace(/\s+/g, ' ').trim();
const slug = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 60) || 'test';

export default class BugReporter implements Reporter {
    private suite!: Suite;
    private rootDir = process.cwd();

    printsToStdio() {
        return false;
    }

    onBegin(config: FullConfig, suite: Suite) {
        this.suite = suite;
        if (config.configFile) this.rootDir = path.dirname(config.configFile);
    }

    onEnd() {
        if (process.env.BUG_REPORT !== '1') return;
        const ran = this.suite.allTests().filter((t) => t.results.some((r) => r.status !== 'skipped'));
        const failed = ran.filter((t) => t.outcome() === 'unexpected' && t.results.at(-1)?.status !== 'interrupted');
        if (!failed.length) {
            if (ran.length) console.log('\n🐞 Bug report: مفيش ولا تيست وقع ✅');
            return;
        }

        const now = new Date();
        const two = (n: number) => String(n).padStart(2, '0');
        const date = `${now.getFullYear()}-${two(now.getMonth() + 1)}-${two(now.getDate())}`;
        const stamp = `${date}_${two(now.getHours())}-${two(now.getMinutes())}-${two(now.getSeconds())}`;
        const dir = path.join(this.rootDir, 'bug-reports', 'runs', stamp);
        fs.mkdirSync(path.join(dir, 'screenshots'), { recursive: true });

        const known = failed.filter((t) => t.tags.includes('@bug'));
        const review = failed.filter((t) => !t.tags.includes('@bug'));
        const rows = (tests: TestCase[], prefix: string) =>
            tests.map((t, i) => this.write(t, `${prefix}-${String(i + 1).padStart(2, '0')}`, dir, date));
        const table = (lines: string[]) =>
            lines.length ? ['| # | Test | Reason | File |', '|---|---|---|---|', ...lines].join('\n') : 'None.';

        fs.writeFileSync(path.join(dir, 'README.md'), [
            `# Test run ${stamp.replace('_', ' ')}`,
            '',
            `- **Tests run:** ${ran.length}`,
            `- **Failed:** ${failed.length} (known bugs: ${known.length}, needs review: ${review.length})`,
            '',
            '## Known bugs (`@bug`)',
            table(rows(known, 'BUG')),
            '',
            '## Needs review',
            'These can be new bugs, or problems in the run itself (rejected login, network, changed data). Check each one before reporting it.',
            '',
            table(rows(review, 'REVIEW')),
            '',
        ].join('\n'));

        const rel = path.relative(this.rootDir, dir).split(path.sep).join('/');
        console.log(`\n🐞 Bug report: ${known.length} بج معروف + ${review.length} محتاج مراجعة ➜ ${rel}/README.md`);
    }

    /** ملف التقرير بتاع تيست واحد – بيرجّع سطره في جدول الـ README */
    private write(test: TestCase, id: string, dir: string, date: string): string {
        const result = test.results.at(-1)!;
        const file = path.relative(this.rootDir, test.location.file).split(path.sep).join('/');
        const error = clean(result.errors[0]?.message ?? result.status);
        const reason = test.annotations.find((a) => a.type === 'bug')?.description ?? error.split('\n')[0];
        const project = test.parent.project()?.name ?? '';
        const name = `${id}-${slug(test.title)}.md`;

        const shot = result.attachments.find((a) => a.name === 'screenshot' && a.path && fs.existsSync(a.path));
        if (shot?.path) fs.copyFileSync(shot.path, path.join(dir, 'screenshots', `${id}.png`));

        fs.writeFileSync(path.join(dir, name), [
            `# ${id}: ${test.title}`,
            '',
            '| Field | Value |',
            '|---|---|',
            `| **Module** | ${cell(test.parent.title)} |`,
            `| **Environment** | ${/\/specs\/(wallet|whatsapp-chats)\//.test(file) ? WALLET_BASE_URL : BASE_URL} |`,
            `| **Found on** | ${date} · ${project} |`,
            `| **Automated test** | \`${file}:${test.location.line}\` |`,
            '',
            '## Description',
            reason,
            '',
            '## Actual result',
            '```',
            error.slice(0, 3000),
            '```',
            '',
            ...(shot ? ['## Screenshot', `![${id}](screenshots/${id}.png)`, ''] : []),
            '## Run again',
            '```bash',
            `npx playwright test ${file}:${test.location.line} --project=${project}`,
            '```',
            '',
        ].join('\n'));
        return `| [${id}](${name}) | ${cell(test.title)} | ${cell(reason).slice(0, 200)} | \`${file}\` |`;
    }
}
