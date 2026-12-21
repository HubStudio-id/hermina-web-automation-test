// npm run bdd:auth — prepares the saved sessions the features use (@as-<role> tags).
// Reuses every saved session that still opens the patient dashboard; signs in only stale or missing ones.
//   npm run bdd:auth              all roles used in src/features/
//   npm run bdd:auth -- --force   sign every role in again
//   HEADED=1 npm run bdd:auth     visible browser (finish a reCAPTCHA challenge by hand if staging ever shows one)
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { chromium } from 'playwright';
import '../src/utils/env';
import { isStateValid, signInAndSave } from '../src/support/auth-state';

function featureFiles(dir: string): string[] {
  return readdirSync(dir).flatMap((name) => {
    const path = join(dir, name);
    return statSync(path).isDirectory() ? featureFiles(path) : path.endsWith('.feature') ? [path] : [];
  });
}

const roles = [...new Set(featureFiles('src/features').flatMap((file) => [...readFileSync(file, 'utf8').matchAll(/@as-([a-z0-9-]+)/g)].map((m) => m[1])))].sort();
const force = process.argv.includes('--force');
const browser = await chromium.launch({ headless: process.env.HEADED !== '1' });
const summary: string[] = [];
let failed = false;
for (const role of roles) {
  if (!force && (await isStateValid(browser, role))) { summary.push(`reused     ${role}`); continue; }
  const status = await signInAndSave(browser, role).catch((e) => { console.error(`${role}: ${(e as Error).message.split('\n')[0]}`); return 0; });
  summary.push(`${status === 200 ? 'signed in ' : `FAILED ${status}`} ${role}`);
  if (status !== 200) failed = true;
}
await browser.close();
console.log(summary.join('\n') || 'no @as-<role> tag in src/features');
if (failed) { console.error('bdd:auth: some sessions could not be saved (try HEADED=1 npm run bdd:auth if reCAPTCHA blocks)'); process.exit(1); }
