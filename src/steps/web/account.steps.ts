// Masuk, Daftar, Keluar — REG-AUTH-01 … 04. These scenarios sign in or register through the form in their own context.
import { Given, Then, When } from '@cucumber/cucumber';
import { randomBytes } from 'node:crypto';
import { expect } from '../../support/bdd-expect';
import type { RegressionWorld } from '../../support/world';
import { LoginPage, RegisterPage, SitePage, PatientDashboardPage, REGISTER_FIELDS } from '../../pages';
import { account, data, urls } from '../../testdata';
import { waitForEmail, linkIn } from '../../utils/gmail';
import { checkedData, track } from '../../support/evidence';
import { waitSeconds } from '../../support/sign-in-ledger';

const login = (w: RegressionWorld) => new LoginPage(w.f);
const reg = (w: RegressionWorld) => new RegisterPage(w.f);
const patient = () => account(data.accounts.patient);

// ---- REG-AUTH-01 / 02 ----
Given('the patient opens the sign-in page', async function (this: RegressionWorld) {
  await login(this).open();
});
When('the patient signs in with the automation account', async function (this: RegressionWorld) {
  await login(this).fill(patient().username, patient().password);
  this.stash.signInStatus = await login(this).submit();
});
Then('the sign-in API answers 200 and the site leaves {string}', async function (this: RegressionWorld, path: string) {
  expect(this.stash.signInStatus).toBe(200);
  await this.page.waitForURL((u) => !u.pathname.includes(path));
});
Then('the header shows {string} instead of {string}', async function (this: RegressionWorld, shown: string, hidden: string) {
  const banner = new SitePage(this.f).banner;
  await expect(banner.getByRole('button', { name: shown })).toBeVisible();
  await expect(banner.getByRole('button', { name: hidden })).toHaveCount(0);
});
When('the patient clicks {string} in the header', async function (this: RegressionWorld, name: string) {
  await Promise.all([this.page.waitForURL(/\/profile/), new SitePage(this.f).banner.getByRole('button', { name }).click()]);
});
Then('the patient dashboard opens with the account name and email', async function (this: RegressionWorld) {
  const d = new PatientDashboardPage(this.f);
  await expect(d.dashboardHeading).toBeVisible();
  await expect(d.main.getByRole('heading', { name: data.patient.displayName, level: 5 })).toBeVisible();
  await expect(d.main.getByText(patient().username, { exact: true })).toBeVisible();
});
When('the patient signs in with the automation email and a wrong password', async function (this: RegressionWorld) {
  await login(this).fill(patient().username, `Salah-${randomBytes(4).toString('hex')}`);
  this.stash.signInStatus = await login(this).submit();
});
Then('the sign-in API refuses it', function (this: RegressionWorld) {
  expect(this.stash.signInStatus).toBeGreaterThanOrEqual(400);
  expect(this.stash.signInStatus, '429 = sign-in rate limit, not a refusal of the password').not.toBe(429);
});
Then('the message {string} shows', async function (this: RegressionWorld, message: string) {
  await expect(this.page.getByText(message, { exact: true }).first()).toBeVisible();
});
Then('the user is still signed out on {string}', async function (this: RegressionWorld, path: string) {
  await expect(this.page).toHaveURL(new RegExp(path));
  await expect(new SitePage(this.f).headerSignInButton).toBeVisible();
});

// ---- REG-AUTH-03 ----
Given('the guest opens the register page', async function (this: RegressionWorld) {
  await reg(this).open();
});
When('the guest clicks {string} with all fields empty', async function (this: RegressionWorld, _b: string) {
  await reg(this).submitEmpty();
});
Then('{string} shows under each of the {int} fields', async function (this: RegressionWorld, _pattern: string, n: number) {
  expect(REGISTER_FIELDS.length).toBe(n);
  for (const f of REGISTER_FIELDS) await expect(reg(this).emptyError(f)).toBeVisible();
});
When('the guest registers a new automation account', { timeout: 240_000 }, async function (this: RegressionWorld) {
  const email = `${data.register.emailPrefix}${Date.now()}@${data.register.emailDomain}`;
  const password = `Qa-${randomBytes(8).toString('hex')}-Hw9`;
  this.cleanup.registeredAccount = { email, password };
  this.stash.registerSince = new Date();
  let result = await reg(this).registerWithResponse({ firstName: data.register.firstName, lastName: data.register.lastName, email, password });
  // Registration is rate-limited per IP: REG-AUTH-03 and REG-AUTH-05 register seconds apart in the serial sign-in
  // phase (run 15 Dec 2026: 429). Wait out the server's Retry-After once (capped), then submit the same form again.
  if (result.status === 429) {
    const wait = Math.min(result.retryAfter ?? 60, 120);
    this.attach(`register API answered 429; waiting ${wait} s (Retry-After) and submitting once more`, 'text/plain');
    await waitSeconds(wait);
    this.stash.registerSince = new Date();
    result = await reg(this).submitFilled();
  }
  this.stash.registerStatus = result.status;
});
Then('the register API answers 201 and the {string} dialog asks to check the email', async function (this: RegressionWorld, title: string) {
  expect(this.stash.registerStatus, this.stash.registerStatus === 429 ? 'register API 429 = registration rate limit per IP (environment, not a product failure): rerun the sign-in phase later' : 'register API status').toBe(201);
  await expect(reg(this).successDialog).toContainText(title);
  await expect(reg(this).successDialog).toContainText('Mohon periksa email Anda dan verifikasi pendaftaran akun');
});
Then('the {string} email arrives addressed to the new name', async function (this: RegressionWorld, _subject: string) {
  this.stash.email = await waitForEmail(this.cleanup.registeredAccount!.email, this.stash.registerSince);
  expect(this.stash.email).toContain('Verifikasi Akun Saya');
  expect(this.stash.email).toContain(data.register.firstName);
});
When('the guest opens the verification link from the email', async function (this: RegressionWorld) {
  await this.page.goto(linkIn(this.stash.email, /awstrack|confirm/i));
});
Then('the account is confirmed', async function (this: RegressionWorld) {
  await expect(this.page.getByText(/Your account has been confirmed|Akun Anda (berhasil|telah) dikonfirmasi/).first()).toBeVisible();
  this.attach(`HW-087 finding (15 Dec 2026, not asserted): the verification link landed on ${new URL(this.page.url()).pathname} after registering in ID.`, 'text/plain');
});
When('the new account signs in', async function (this: RegressionWorld) {
  await this.context.clearCookies();
  const status = await login(this).signInAs({ username: this.cleanup.registeredAccount!.email, password: this.cleanup.registeredAccount!.password });
  expect(status, 'sign-in of the new account').toBe(200);
});
Then('{string} lists one profile with the account name and {string}', async function (this: RegressionWorld, _list: string, insurance: string) {
  const d = await new PatientDashboardPage(this.f).openAndWaitForProfiles();
  const name = `${data.register.firstName} ${data.register.lastName}`;
  await expect(d.profileNames).toHaveText([name]);
  await expect(d.main.getByText(insurance, { exact: true })).toBeVisible();
});

// ---- REG-AUTH-04 ----
Given('the patient signs in through the form in a fresh browser', async function (this: RegressionWorld) {
  expect(await login(this).signInAs(patient()), 'sign-in status').toBe(200);
});
When('the patient opens the dashboard and clicks {string}', async function (this: RegressionWorld, _b: string) {
  await (await new PatientDashboardPage(this.f).open()).startSignOut();
});
Then('the {string} dialog asks {string}', async function (this: RegressionWorld, title: string, question: string) {
  const d = new PatientDashboardPage(this.f).signOutDialog;
  await expect(d).toContainText(title);
  await expect(d).toContainText(question);
});
When('the patient confirms {string}', async function (this: RegressionWorld, _b: string) {
  await new PatientDashboardPage(this.f).confirmSignOut();
});
Then('the site opens {string}', async function (this: RegressionWorld, path: string) {
  await expect(this.page).toHaveURL(new RegExp(`${path}(\\?|$)`));
});
When('the patient opens {string} directly', async function (this: RegressionWorld, path: string) {
  await this.page.goto(`${urls.web}${path}`);
});
Then('the site redirects to {string}', async function (this: RegressionWorld, path: string) {
  await expect(this.page).toHaveURL(new RegExp(path), { timeout: 30_000 });
  await expect(login(this).pageHeading).toBeVisible();
});

// ---- REG-AUTH-05 (QA lead request, 15 Dec 2026) ----
When('the account is deleted with {string}', async function (this: RegressionWorld, _b: string) {
  const d = await new PatientDashboardPage(this.f).open();
  this.stash.deleteStatus = await d.deleteAccount(data.register.deleteReason, this.cleanup.registeredAccount!.password);
});
Then('the delete API accepts it and the site leaves the dashboard', async function (this: RegressionWorld) {
  expect(this.stash.deleteStatus, '«Hapus Akun» API status').toBeLessThan(300);
  await expect(this.page).not.toHaveURL(/\/profile(\/|\?|$)/, { timeout: 30_000 });
});
When('the deleted account signs in again with the same email and password', async function (this: RegressionWorld) {
  await this.context.clearCookies();
  const acc = this.cleanup.registeredAccount!;
  await login(this).open();
  await login(this).fill(acc.email, acc.password);
  const [response] = await Promise.all([this.f.browser.waitForResponse(/\/api\/auth\/login/), login(this).submit().then((s) => { this.stash.signInStatus = s; })]);
  const body = await response.json().catch(() => ({}));
  this.stash.signInMessage = String(body?.message ?? body?.error ?? body?.errors?.[0]?.message ?? '');
  // Refused: the account is gone, nothing left for the @delete-registered-account hook (it would sign in again).
  if (this.stash.signInStatus !== 200) this.cleanup.registeredAccount = undefined;
});
Then('the message shown for the deleted account is noted', async function (this: RegressionWorld) {
  // No TC states the wording yet: noted (API message + whether the page shows it), not asserted.
  const message: string = this.stash.signInMessage;
  const onPage = message ? this.page.getByText(message, { exact: false }).first() : undefined;
  const shown = onPage ? await onPage.isVisible().catch(() => false) : false;
  if (shown && onPage) { await onPage.scrollIntoViewIfNeeded().catch(() => undefined); track(onPage); }
  checkedData([`Sign-in API: ${this.stash.signInStatus}`, `API message: «${message || '(none)'}»`, `Shown on the page: ${shown ? 'yes' : 'no'}`]);
  this.attach(`REG-AUTH-05: deleted account sign-in answered ${this.stash.signInStatus}; API message «${message || 'none'}»; shown on the page: ${shown ? 'yes' : 'no'}`, 'text/plain');
});
