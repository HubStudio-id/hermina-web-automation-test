// npm run bdd:data-check — read-only preflight before every regression run. Each reserved fixture has one check:
// exists, right state, not expiring. Exit code 1 when a check fails (the run would be blocked by its data).
// Rebuild hints point at `npm run bdd:accounts` / the case that recreates the record. Nothing secret is printed.
import { chromium } from 'playwright';
import { readFileSync, existsSync } from 'node:fs';
import '../src/utils/env';
import { account, data, urls } from '../src/testdata';
import { blockTrackers } from '../src/support/trackers';
import { isStateValid, statePath } from '../src/support/auth-state';

const results: { name: string; ok: boolean | 'warn'; detail: string }[] = [];
const check = (name: string, ok: boolean | 'warn', detail: string) => results.push({ name, ok, detail });
const browser = await chromium.launch();

try {
  // 1. Credentials in .env
  const user = account(data.accounts.patient);
  check('account in .env', Boolean(user.username && user.password), user.username ? `QA_USER_PATIENT set (${user.username.replace(/^(.{6}).*@/, '$1…@')})` : 'QA_USER_PATIENT / QA_PASS_PATIENT missing — npm run bdd:accounts');

  // 2. Saved session and its expiry
  const role = data.accounts.patient;
  const valid = await isStateValid(browser, role);
  check('saved session', valid ? true : 'warn', valid ? statePath(role) : 'missing or stale — bdd:auth signs in again at the start of the run');
  if (existsSync(statePath(role))) {
    const cookies = JSON.parse(readFileSync(statePath(role), 'utf8')).cookies as { name: string; expires: number }[];
    const at = cookies.find((c) => c.name === '__h_at');
    if (at && at.expires > 0) {
      const days = (at.expires * 1000 - Date.now()) / 86_400_000;
      check('session expiry', days > 2 ? true : 'warn', `${new Date(at.expires * 1000).toISOString().slice(0, 10)} (${days.toFixed(1)} days)`);
    }
  }

  if (valid) {
    const context = await browser.newContext({ storageState: statePath(role) });
    await blockTrackers(context);
    await context.addInitScript(() => { try { localStorage.setItem('has_completed_onboarding', 'true'); } catch {} });
    const page = await context.newPage();

    // 3. Reserved second profile (data.secondProfile) with insurance BCA Life (REG-PP-02, REG-JT-03/04)
    const [profilesResponse] = await Promise.all([page.waitForResponse(/\/api\/v1\/profiles\?/), page.goto(urls.page('/profile'), { waitUntil: 'domcontentloaded' })]);
    const profiles = ((await profilesResponse.json()).data ?? []).map((p: any) => p.attributes ?? p);
    const nameOf = (p: any) => (p.full_name ?? `${p.first_name ?? ''} ${p.last_name ?? ''}`).trim();
    const second = profiles.find((p: any) => nameOf(p) === data.secondProfile.fullName);
    check(`profile «${data.secondProfile.fullName}»`, Boolean(second), second ? 'present' : 'missing — npm run bdd:accounts');
    const owner = profiles.find((p: any) => nameOf(p) === data.patient.profileName);
    check(`owner profile «${data.patient.profileName}»`, Boolean(owner), owner ? 'present' : 'renamed or missing — update data.patient.profileName');
    const leftovers = profiles.filter((p: any) => [data.newProfile.fullName, data.insuranceProfile.fullName].includes(nameOf(p))).map(nameOf);
    check('no leftover throwaway profile', leftovers.length ? 'warn' : true, leftovers.length ? `${leftovers.join(', ')} left by a failed REG-PP-03/04 run; their Before hooks delete them` : 'clean');
    if (second) {
      await page.getByText(data.secondProfile.fullName, { exact: true }).first().click();
      const dialog = page.getByRole('dialog').filter({ hasText: 'Profil Terdaftar' });
      await dialog.waitFor({ timeout: 30_000 });
      const hasIns = await dialog.getByText(data.insurance.provider, { exact: false }).first().waitFor({ timeout: 15_000 }).then(() => true, () => false);
      check(`insurance «${data.insurance.provider}»`, hasIns, hasIns ? `present on ${data.secondProfile.fullName}` : 'missing — npm run bdd:accounts');
    }

    // 4. At least one finished booking (REG-PP-05/06); no upcoming leftover with the QA doctor
    const [completed] = await Promise.all([page.waitForResponse(/\/api\/v1\/appointments\?.*status=completed/), page.goto(urls.page('/profile/doctors-appointment?status=completed'), { waitUntil: 'domcontentloaded' })]);
    const done = (await completed.json()).data ?? [];
    check('finished booking', done.length > 0, done.length ? `${done.length} finished booking(s)` : 'none — run REG-JT-04 once (books and cancels)');
    const [upcoming] = await Promise.all([page.waitForResponse(/\/api\/v1\/appointments\?.*status=upcoming/), page.goto(urls.page('/profile/doctors-appointment?status=upcoming'), { waitUntil: 'domcontentloaded' })]);
    const open = (await upcoming.json()).data ?? [];
    check('no upcoming leftover', open.length ? 'warn' : true, open.length ? `${open.length} upcoming booking(s); the @cancel-booking hook cancels QA-doctor ones` : 'clean');

    // 5. QA doctor has a bookable date within 3 weeks (REG-JT-*)
    const [calendar] = await Promise.all([page.waitForResponse(/\/schedules\?.*type=calendar/), page.goto(urls.page(`/doctors/${data.doctor.slug}`), { waitUntil: 'domcontentloaded' })]);
    check('QA doctor calendar', calendar.status() === 200, `schedule API ${calendar.status()}`);
    // The calendar renders after the schedule response: wait for a first enabled date before counting.
    const cells = page.locator('td[title]:not(.ant-picker-cell-disabled).ant-picker-cell-in-view');
    await cells.first().waitFor({ timeout: 15_000 }).catch(() => undefined);
    const enabled = await cells.count();
    check('QA doctor bookable dates', enabled > 0, `${enabled} enabled date(s) in the visible month`);
    await context.close();
  }

  // 6. Public pages the cases depend on
  const pub = await browser.newContext();
  for (const [name, path] of [
    ['QA doctor profile', `/doctors/${data.doctor.slug}`],
    ['partner package', `/service-package/${data.partner.verifyPartnerSlug}/partnership/${data.partner.packageSlug}`],
    ['Hermina Run registration', '/herminarun/hermina-run-2027/registration'],
    ['featured service detail', `/featured-services/${data.featuredServices.detailSlug}`],
  ] as const) {
    const r = await pub.request.get(urls.page(path));
    check(name, r.status() < 400, `HTTP ${r.status()}`);
  }
  const active = await pub.request.get(`${urls.api}/public/hermina/runs/active?locale=id&lang=id`);
  const run = (await active.json().catch(() => ({})))?.data?.attributes ?? {};
  check('active Hermina Run', active.status() === 200 && Boolean(run.name ?? run.title), `${run.name ?? run.title ?? 'none'} (RUN-01/02 expect «Hermina Run 2027»)`);
  // Featured service with a related doctor (REG-FU-03)
  const docs = await pub.request.get(`${urls.api}/public/special-services/${data.featuredServices.detailSlug}/doctors?lang=id`);
  const n = ((await docs.json().catch(() => ({})))?.data ?? []).length;
  check('featured service has a doctor', n > 0, `${data.featuredServices.detail}: ${n} doctor(s) — pick another service in data.featuredServices if 0`);
  await pub.close();
} finally {
  await browser.close();
}

for (const r of results) console.log(`${r.ok === true ? 'OK  ' : r.ok === 'warn' ? 'WARN' : 'FAIL'}  ${r.name.padEnd(30)} ${r.detail}`);
const failed = results.filter((r) => r.ok === false);
console.log(failed.length ? `\n${failed.length} check(s) failed: fix the data before the run.` : '\nPreflight OK.');
process.exit(failed.length ? 1 : 0);
