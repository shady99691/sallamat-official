/**
 * npm run test:all ➜ كل التستات (UI + API) ما عدا البيرفورمنس (JMeter) + تسجيل البجز في bug-reports/runs/<التاريخ>
 *
 * - من غير توقف بين التستات (NO_PAUSE) ومن غير ما البراوزر يظهر (HEADLESS). عشان تشوفه: $env:HEADLESS="0"
 * - أي إضافة بتتبعت لـ Playwright:  npm run test:all -- tests/specs/templates
 */
const { spawnSync } = require('child_process');
const path = require('path');

const cli = path.join(path.dirname(require.resolve('@playwright/test/package.json')), 'cli.js');
const result = spawnSync(process.execPath, [cli, 'test', ...process.argv.slice(2)], {
    stdio: 'inherit',
    cwd: path.resolve(__dirname, '..'),
    env: { HEADLESS: '1', ...process.env, NO_PAUSE: '1', BUG_REPORT: '1' },
});
process.exit(result.status ?? 1);
