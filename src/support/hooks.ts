// Browser lifecycle, sessions by tag, data clean-up by tag, evidence screenshots and failure traces.
//   @as-<role>                 restore the saved session of that account (.auth/<role>.json, npm run bdd:auth)
//   @sign-ins-<n>              the scenario signs in n times itself: wait for room in the sign-in window first
//   @cancel-booking            cancel every appointment the scenario booked (REG-JT-04/05)
//   @delete-created-profiles   delete every patient profile the scenario added (REG-PP-03/04)
//   @unfavorite                the QA doctor is not a favorite before and after (REG-DOK-05)
//   @delete-registered-account delete the account REG-AUTH-03 registered («Hapus Akun»)
import { Before, After, BeforeAll, AfterAll, BeforeStep, AfterStep, Status } from '@cucumber/cucumber';
import { chromium, type Browser } from 'playwright';
import { existsSync, mkdirSync, chmodSync } from 'node:fs';
import '../utils/env';
import { RegressionWorld } from './world';
import { fixturesFor } from './adapter';
import { statePath } from './auth-state';
import { reserveSignIns } from './sign-in-ledger';
import { blockTrackers } from './trackers';
import { cleanupHandlers } from './fixtures';
import { resetScenario, resetStep, stepShot, tookExplicitShot, watchNetwork } from './evidence';

let browser: Browser;
const TRACE_DIR = 'reports/traces';

BeforeAll(async function () {
  browser = await chromium.launch({ headless: process.env.HEADED !== '1' });
});

AfterAll(async function () {
  await browser?.close();
});

Before(async function (this: RegressionWorld, { pickle }) {
  const tags = pickle.tags.map((tag) => tag.name);
  const roles = tags.filter((tag) => tag.startsWith('@as-')).map((tag) => tag.slice(4));
  const missing = roles.filter((role) => !existsSync(statePath(role)));
  if (missing.length) throw new Error(`No saved session for ${missing.join(', ')}: run «npm run bdd:auth» first`);
  const signIns = Number(tags.find((tag) => tag.startsWith('@sign-ins-'))?.slice(10) ?? 0);
  if (signIns) await reserveSignIns(signIns, pickle.name);
  this.context = await browser.newContext({
    storageState: roles.length ? statePath(roles[0]) : undefined,
    viewport: { width: 1366, height: 800 },
    locale: 'id-ID',
    timezoneId: 'Asia/Jakarta',
  });
  await blockTrackers(this.context);
  watchNetwork(this.context);
  // The first-visit «Selamat Datang» / «Dapatkan Halo Hermina» modal covers every page once per browser; the site
  // remembers it in localStorage. No TC covers it, so every context starts as a returning visitor.
  await this.context.addInitScript(() => { try { localStorage.setItem('has_completed_onboarding', 'true'); } catch {} });
  this.page = await this.context.newPage();
  resetScenario();
  this.f = fixturesFor(this.page);
  // Not traced when the scenario types a password itself (@sign-ins-<n>, @account-create): a trace records typed values.
  this.tracing = process.env.BDD_TRACE !== '0' && !signIns && !tags.includes('@account-create');
  if (this.tracing) await this.context.tracing.start({ screenshots: true, snapshots: true, sources: false });
});

for (const [tag, handler] of Object.entries(cleanupHandlers)) {
  if (handler.before) Before({ tags: tag }, async function (this: RegressionWorld, { pickle }) { await handler.before!(this, pickle.tags.map((t) => t.name)); });
}

// After hooks run in reverse order: evidence (registered last) first, then clean-ups, then the context closes.
After(async function (this: RegressionWorld) {
  await this.context?.close();
});
for (const [tag, handler] of Object.entries(cleanupHandlers)) {
  if (handler.after) After({ tags: tag }, async function (this: RegressionWorld, { pickle }) { await handler.after!(this, pickle.tags.map((t) => t.name)); });
}
// Evidence: one annotated shot per Then/And step (support/evidence.ts), plus a FAIL shot where a Given/When fails.
BeforeStep(function (this: RegressionWorld, { pickleStep }) {
  resetStep();
  this.currentStepText = pickleStep.text;
});
AfterStep(async function (this: RegressionWorld, { pickleStep, result }) {
  const failed = result.status === Status.FAILED;
  if (!failed && result.status !== Status.PASSED) return;
  if (pickleStep.type === 'Outcome') {
    if (!tookExplicitShot() || failed) await stepShot(this, failed ? 'FAIL' : 'PASS', 'Check', result.message);
  } else if (failed) await stepShot(this, 'FAIL', 'Failed at', result.message);
  if (failed) this.failShot = true;
});
After(async function (this: RegressionWorld, { pickle, result }) {
  if (!this.page || this.page.isClosed()) return;
  const failed = result?.status === Status.FAILED;
  // A failure in a hook (fixture set-up or clean-up) has no step shot: keep the last screen.
  if ((failed && !this.failShot) || (!this.evidenceCount && !this.failShot)) {
    const screenshot = await this.page.screenshot({ fullPage: false }).catch(() => undefined);
    if (screenshot) this.attach(screenshot, { mediaType: 'image/png', fileName: 'Final screen.png' });
  }
  if (failed) this.attach(`URL at failure: ${this.page.url()}`, 'text/plain');
  if (!this.tracing) return;
  if (!failed) { await this.context.tracing.stop(); return; }
  // Kept only for failures. The trace holds session cookies and page data: mode 600, never share it.
  mkdirSync(TRACE_DIR, { recursive: true, mode: 0o700 });
  const id = pickle.tags.map((t) => t.name).find((t) => t.startsWith('@REG-'))?.slice(1) ?? 'scenario';
  const path = `${TRACE_DIR}/${id}_${pickle.name.replace(/[^A-Za-z0-9]+/g, '-').slice(0, 60)}_${Date.now()}.zip`;
  await this.context.tracing.stop({ path });
  chmodSync(path, 0o600);
  this.attach(`Playwright trace: ${path}\nOpen: npm run bdd:trace -- ${path}`, 'text/plain');
});
