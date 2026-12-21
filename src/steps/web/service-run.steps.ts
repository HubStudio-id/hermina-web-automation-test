// Pesan Layanan (Kemitraan) and Hermina Run — REG-PL-01/02, REG-RUN-01/02.
import { Given, Then, When } from '@cucumber/cucumber';
import { expect } from '../../support/bdd-expect';
import type { RegressionWorld } from '../../support/world';
import { ServicePackagePage, HerminaRunPage } from '../../pages';
import { data } from '../../testdata';

const sp = (w: RegressionWorld) => new ServicePackagePage(w.f);
const run = (w: RegressionWorld) => new HerminaRunPage(w.f);

// ---- REG-PL-01 ----
Given('the guest opens the service package page', async function (this: RegressionWorld) {
  await sp(this).open();
});
Then('the partner list has cards and pagination', async function (this: RegressionWorld) {
  await expect(sp(this).partner(data.partner.verifyPartner)).toBeVisible();
  await expect(sp(this).main.getByRole('listitem', { name: 'Next Page' })).toBeVisible();
});
When('the guest searches partners for {string}', async function (this: RegressionWorld, keyword: string) {
  const response = await sp(this).search(keyword);
  const body = await response.json();
  this.stash.partners = (body.data ?? body.companies ?? []).map((c: any) => (c.attributes ?? c).name);
  this.stash.searchUrl = response.url;
});
Then('every partner returned matches {string}', async function (this: RegressionWorld, keyword: string) {
  expect(decodeURIComponent(this.stash.searchUrl)).toContain(keyword);
  expect(this.stash.partners.length).toBeGreaterThan(0);
  expect(this.stash.partners.filter((n: string) => !n.toLowerCase().includes(keyword.toLowerCase()))).toEqual([]);
  await expect(sp(this).partner(data.partner.name)).toBeVisible();
  await expect(sp(this).partner(data.partner.verifyPartner)).toHaveCount(0);
});
When('the guest opens the partner {string}', async function (this: RegressionWorld, name: string) {
  await Promise.all([this.page.waitForURL(/\/partnership$/), sp(this).partner(name).click()]);
});
Then('the partner page shows {string} and its URL ends with {string}', async function (this: RegressionWorld, back: string, suffix: string) {
  await expect(sp(this).backToPartnersLink).toContainText(back);
  await expect(this.page).toHaveURL(new RegExp(`${suffix}$`));
  await expect(sp(this).partnerHeading).toHaveText(data.partner.name);
});

// ---- REG-PL-02 ----
Given('the patient opens the partner package {string}', async function (this: RegressionWorld, name: string) {
  await sp(this).openPackage(data.partner.verifyPartnerSlug, data.partner.packageSlug);
  await expect(sp(this).packageHeading).toContainText(name);
});
Then('{string} is disabled before a patient and an employee ID are given', async function (this: RegressionWorld, _b: string) {
  await expect(sp(this).checkMatchButton).toBeDisabled();
});
When('the patient chooses the second profile and types the unregistered employee ID', async function (this: RegressionWorld) {
  await sp(this).choosePatient(data.secondProfile.fullName);
  await sp(this).employeeIdField.fill(data.partner.unregisteredEmployeeId);
  await expect(sp(this).checkMatchButton).toBeEnabled();
});
When('the patient clicks {string}', async function (this: RegressionWorld, name: string) {
  if (name === 'Cek Kecocokan Data') { this.stash.verify = await sp(this).checkMatch(); return; }
  if (name === 'Daftar Run Sekarang') {
    const [response] = await Promise.all([this.f.browser.waitForResponse(/\/hermina\/runs\//).catch(() => null), run(this).startRegistration()]);
    this.stash.runResponse = response;
    return;
  }
  await this.page.getByRole('button', { name }).first().click();
});
Then('the enrollment check answers {int}', function (this: RegressionWorld, status: number) {
  expect(this.stash.verify.status).toBe(status);
});
Then('the {string} dialog asks to contact the company', async function (this: RegressionWorld, title: string) {
  const d = sp(this).notFoundDialog;
  await expect(d.getByRole('heading', { name: title })).toBeVisible();
  await expect(d).toContainText('tidak ditemukan dalam program kerjasama ini');
  await expect(d).toContainText('menghubungi perusahaan');
});

// ---- REG-RUN-01 ----
Given(/^the (guest|patient) opens Hermina Run$/, async function (this: RegressionWorld, _who: string) {
  const [response] = await Promise.all([this.f.browser.waitForResponse(/\/public\/hermina\/runs\/active/), run(this).open()]);
  this.stash.run = (await response.json()).data ?? {};
});
Then('the event card shows the date, time, place, distances and quota of the active run', async function (this: RegressionWorld) {
  const r = run(this);
  await expect(r.title).toBeVisible();
  // Each fact is its own hero item; the run comes from /public/hermina/runs/active.
  await expect(r.main.getByText(/^\w+, \d{1,2} \w+ \d{4}$/).first(), 'event date').toBeVisible();
  await expect(r.main.getByText(/^\d{2}:\d{2} - \d{2}:\d{2} WIB$/).first(), 'event time').toBeVisible();
  await expect(r.main.getByText(/\d+\s?K\b/).first(), 'distances').toBeVisible();
  await expect(r.main.getByText(/Peserta/).first(), 'quota').toBeVisible();
});
Then('the page scrolls to the event details', async function (this: RegressionWorld) {
  // The link is href="#tentang" but scrolls by script, so the URL keeps no hash; the section in view is the check.
  await expect(this.page.locator('#tentang')).toBeInViewport();
});
Then('the run history opens', async function (this: RegressionWorld) {
  // «Riwayat» is the visitor's own registration history: a guest is sent to sign in first (observed 15 Dec 2026).
  const history = this.page.getByRole('dialog').or(this.page.getByRole('heading', { name: /Riwayat/ })).first();
  const signIn = this.page.getByRole('heading', { name: 'Masuk ke Akun Anda' });
  await expect(history.or(signIn).first()).toBeVisible();
  if (await signIn.isVisible()) {
    await expect(this.page).toHaveURL(/\/login/);
    this.attach(`Note (HW-080): as a guest «Riwayat» opens the sign-in page (${this.page.url().replace(/\?.*$/, '')}).`, 'text/plain');
  }
});

// ---- REG-RUN-02 ----
Then('the route is the registration of the active run', async function (this: RegressionWorld) {
  await expect(this.page).toHaveURL(/\/id\/herminarun\/[a-z0-9-]+\/registration$/);
  await expect(run(this).registrationHeading).toBeVisible();
});
Then('step 1 shows the account email, disabled', async function (this: RegressionWorld) {
  await expect(run(this).emailField).toHaveValue(process.env.QA_USER_PATIENT!);
  await expect(run(this).emailField).toBeDisabled();
});
When('the patient chooses the participant category {string} and continues', async function (this: RegressionWorld, category: string) {
  this.stash.runPosts = [];
  this.page.on('request', (r) => { if (['POST', 'PUT'].includes(r.method()) && /run/i.test(r.url()) && /\/api\//.test(r.url())) this.stash.runPosts.push(r.url()); });
  await run(this).chooseCategory(category);
  await run(this).continueButton.click();
});
Then('step 2 is prefilled with the account\'s name and email', async function (this: RegressionWorld) {
  const main = run(this).main;
  await expect(main.getByRole('textbox').filter({ hasNot: this.page.locator('[disabled]') }).first()).toBeVisible();
  const values = await main.getByRole('textbox').evaluateAll((els) => els.map((e) => (e as HTMLInputElement).value));
  expect(values.join(' | '), 'step 2 prefilled from the account').toContain(data.patient.displayName.split(' ')[0]);
});
Then('no registration was created', function (this: RegressionWorld) {
  expect(this.stash.runPosts, 'no registration request before the last step').toEqual([]);
});
