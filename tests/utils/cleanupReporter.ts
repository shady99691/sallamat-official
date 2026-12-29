import path from 'path';
import type { FullConfig, FullResult, Reporter, TestCase, TestResult } from '@playwright/test/reporter';
import testData from '../testdata/testdata.json';
import { BASE_URL, WALLET_BASE_URL } from './env';
import { cleanupAccount, type CleanupAccount } from './cleanup';

/**
 * Reporter بيشغّل تنضيف الداتا (tests/utils/cleanup.ts) مرة واحدة في آخر كل رن.
 *
 * - بيشتغل بس لو فيه تستات اتشغلت فعلًا (مش مع --list)، وبينضّف الأكونت اللي تستاته اشتغلت بس:
 *     tests/specs/wallet ➜ أكونت المحفظة (dev)     باقي المشروع ➜ الأكونت القديم (demo)
 * - بيستخدم الجلسة المحفوظة من الـ fixtures (test-results/.auth) لو موجودة،
 *   وإلا بيعمل لوجين واحد بالـ API.
 * - التنضيف عمره ما بيوقّع الرن: لو حصل error بيتطبع بس.
 *
 *   CLEANUP=0          ➜ من غير تنضيف
 *   CLEANUP_DRY_RUN=1  ➜ يطبع اللي هيتمسح من غير ما يمسح
 */
type Users = { validUser?: { email: string; password: string }; walletUser?: { email: string; password: string } };

export default class CleanupReporter implements Reporter {
    private config!: FullConfig;
    private files = new Set<string>();

    printsToStdio() {
        return false;
    }

    onBegin(config: FullConfig) {
        this.config = config;
    }

    /** بنسجّل الملفات اللي اتشغلت فعلًا بس (مع --list مفيش ولا تست بيشتغل ➜ مفيش تنضيف) */
    onTestEnd(test: TestCase, result: TestResult) {
        if (result.status !== 'skipped') this.files.add(test.location.file.split(path.sep).join('/'));
    }

    async onEnd(_result: FullResult) {
        if (process.env.CLEANUP === '0' || this.files.size === 0) return;
        const dryRun = process.env.CLEANUP_DRY_RUN === '1';
        const users = testData as unknown as Users;
        const authDir = path.resolve(this.config.projects[0]?.outputDir ?? 'test-results', '.auth');
        const ranWallet = [...this.files].some((f) => f.includes('/tests/specs/wallet/'));
        // محادثات واتساب (dev) مش بتعمل داتا محتاجة تنضيف ➜ منعملش لوجين على demo عشانها
        const ranOther = [...this.files].some((f) => !/\/tests\/specs\/(wallet|whatsapp-chats)\//.test(f));

        const accounts: CleanupAccount[] = [];
        if (ranOther && users.validUser?.email) {
            accounts.push({
                label: `demo (${BASE_URL})`, baseUrl: BASE_URL, ...users.validUser,
                storageStateFiles: [path.join(authDir, 'worker-0.json')],
            });
        }
        if (ranWallet && users.walletUser?.email) {
            accounts.push({
                label: `wallet (${WALLET_BASE_URL})`, baseUrl: WALLET_BASE_URL, ...users.walletUser,
                storageStateFiles: [path.join(authDir, 'wallet-worker-0.json')],
            });
        }

        for (const account of accounts) {
            try {
                const r = await cleanupAccount(account, dryRun);
                const total = r.deleted.length + r.stopped.length;
                console.log(`\n🧹 Cleanup ${r.label}${dryRun ? ' – DRY RUN' : ''}: ${total ? '' : 'مفيش داتا تستات فاضلة ✅'}`);
                r.stopped.forEach((x) => console.log(`   ⏹️  ${x}`));
                r.deleted.forEach((x) => console.log(`   🗑️  ${x}`));
                r.failed.forEach((x) => console.log(`   ⚠️  ${x}`));
            } catch (e) {
                console.log(`\n⚠️  Cleanup ${account.label} skipped – ${(e as Error).message.split('\n')[0]}`);
            }
        }
    }
}
