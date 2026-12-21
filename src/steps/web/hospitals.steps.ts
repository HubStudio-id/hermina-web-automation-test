// Rumah Sakit Kami, Profil Cabang, Spesialis, Fasilitas Unggulan — REG-RS-01 … 05, REG-FU-01 … 03.
import { Given, Then, When } from '@cucumber/cucumber';
import { expect } from '../../support/bdd-expect';
import type { RegressionWorld } from '../../support/world';
import { BranchListPage, BranchProfilePage, SpecialitiesPage, FeaturedServicesPage, FeaturedServiceDetailPage, DoctorProfilePage } from '../../pages';
import { data, urls } from '../../testdata';
import { escapeRegExp } from '../../support/step-helpers';
import { checkedData, evidence } from '../../support/evidence';

const branchList = (w: RegressionWorld) => new BranchListPage(w.f);
const branch = (w: RegressionWorld) => new BranchProfilePage(w.f);
const fu = (w: RegressionWorld) => new FeaturedServicesPage(w.f);

// ---- REG-RS-01 ----
Then('the list shows one card per hospital from the hospital API', async function (this: RegressionWorld) {
  const [response] = await Promise.all([this.f.browser.waitForResponse(/\/public\/hospitals\?/), branchList(this).open()]);
  const body = await response.json();
  const hospitals = body.data ?? body.hospitals ?? [];
  expect(hospitals.length, 'hospitals from /public/hospitals').toBeGreaterThan(10);
  const list = hospitals.map((h: any) => h.attributes ?? h);
  // A card shows «Hubungi Rumah Sakit» only when the hospital has a contact (staging has «Rumah Sakit Awan Teduh» with none).
  const withContact = list.filter((h: any) => h.contact_phone || h.wa_number || h.call_center || h.emergency_contact_number);
  await expect(branchList(this).contactButtons).toHaveCount(withContact.length);
  for (const h of list) await expect(branchList(this).main.getByText(h.name, { exact: false }).first(), `card «${h.name}»`).toBeAttached();
  await expect(branchList(this).branchCard(data.branch.name)).toBeVisible();
});
When('the guest opens the branch {string}', async function (this: RegressionWorld, name: string) {
  await Promise.all([this.page.waitForURL(/\/branch\/[a-z-]+/, { waitUntil: 'commit' }), branchList(this).branchCard(name).click()]);
});

// ---- REG-RS-02 ----
Given('the guest opens the profile of branch {string}', async function (this: RegressionWorld, slug: string) {
  await branch(this).open(slug);
});
Then('the breadcrumb reads {string} and {string} shows', async function (this: RegressionWorld, crumbs: string, button: string) {
  const b = branch(this);
  const parts = crumbs.split(' › ');
  await expect(b.breadcrumb.getByRole('listitem')).toHaveText(parts);
  await expect(b.title).toHaveText(data.branch.title);
  await expect(b.main.getByRole('button', { name: button })).toBeVisible();
});
When('the guest moves the photo carousel forward', async function (this: RegressionWorld) {
  this.stash.counterBefore = await branch(this).photoCounter.innerText();
  // The first click can land before the carousel hydrates; retry the click until the counter leaves «1 / N».
  await expect(async () => {
    await branch(this).nextPhotoButton.click();
    await expect(branch(this).photoCounter).not.toHaveText(/^1 \//, { timeout: 2_000 });
  }).toPass({ timeout: 20_000 });
});
Then('the counter moves from {string} to {string}', async function (this: RegressionWorld, _from: string, _to: string) {
  const [, total] = this.stash.counterBefore.split(' / ');
  expect(this.stash.counterBefore).toBe(`1 / ${total}`);
  await expect(branch(this).photoCounter).toHaveText(`2 / ${total}`);
});
Then('the contact bar shows a phone with IGD, WhatsApp, the address, {string}, Instagram and TikTok', async function (this: RegressionWorld, directions: string) {
  const b = branch(this);
  await expect(b.phoneLink).toHaveAccessibleName(/^Telepon [\d-]+; IGD: [\d-]+/);
  await expect(b.phoneLink).toHaveAttribute('href', /^tel:/);
  await expect(b.whatsappLink).toHaveAttribute('href', /wa\.me|whatsapp/);
  await expect(b.addressText).toContainText('Kemayoran');
  await expect(b.main.getByRole('link', { name: directions })).toHaveAttribute('href', /maps|goo\.gl/);
  await expect(b.instagramLink).toHaveAttribute('href', /instagram\.com/);
  await expect(b.tiktokLink).toHaveAttribute('href', /tiktok\.com/);
});

// ---- REG-RS-03 ----
Then('each of the chips {string}, {string}, {string} shows its own title with {string} and {string}', async function (this: RegressionWorld, a: string, b2: string, c: string, s1: string, s2: string) {
  const b = branch(this);
  const descriptions: string[] = [];
  this.stash.supporting = [] as string[];
  for (const chip of [a, b2, c]) {
    await b.serviceChip(chip).click();
    await expect(b.serviceChip(chip)).toHaveAttribute('aria-pressed', 'true');
    await expect(b.serviceTitle).toHaveText(chip);
    for (const s of [s1, s2]) await expect(b.serviceSection(s), `«${chip}» › «${s}»`).toBeVisible();
    const supporting = await b.serviceSection('Fasilitas pendukung').isVisible();
    this.stash.supporting.push(`«${chip}»: «Fasilitas pendukung» ${supporting ? 'shown' : 'not shown'}`);
    await evidence(this, { label: `chip «${chip}»`, highlight: [b.serviceChip(chip), b.serviceTitle, b.serviceSection(s1), b.serviceSection(s2)] });
    descriptions.push(await b.tabPanel('Layanan Unggulan').innerText());
  }
  expect(new Set(descriptions).size, 'each chip shows its own content').toBe(3);
});
Then('whether each chip shows {string} is noted', function (this: RegressionWorld, _section: string) {
  // Not asserted (QA lead, 21 Dec 2026): the section disappeared from every chip after 16 Dec; HW-042 still lists it.
  checkedData(this.stash.supporting);
  this.attach(`Note (HW-042 lists «Fasilitas pendukung»; not asserted since 21 Dec 2026):\n${this.stash.supporting.join('\n')}`, 'text/plain');
});
Then('the chips include {string}, {string}, {string}, {string} and {string}', async function (this: RegressionWorld, a: string, b2: string, c: string, d: string, e: string) {
  for (const n of [a, b2, c, d, e]) await expect(branch(this).serviceChip(n)).toBeVisible();
});

// ---- REG-RS-04 ----
When('the guest opens the branch tab {string}', async function (this: RegressionWorld, tab: string) {
  await branch(this).tab(tab).click();
  await expect(branch(this).tab(tab)).toHaveAttribute('aria-selected', 'true');
});
Then('the tab shows {string}', async function (this: RegressionWorld, text: string) {
  await expect(branch(this).tabPanel('Dokter').getByText(text, { exact: true }).first()).toBeVisible();
});
When('the guest searches the branch doctors for the QA doctor', async function (this: RegressionWorld) {
  const b = branch(this);
  await b.doctorSearchBox.fill(data.doctor.searchKeyword);
  const [response] = await Promise.all([this.f.browser.waitForResponse(/\/doctors\?/), b.doctorSearchButton.click()]);
  this.stash.searchUrl = response.url;
  this.stash.doctors = ((await response.json()).data ?? []).map((d: any) => d.attributes ?? d);
});
Then('every doctor returned practises at Hermina Kemayoran', async function (this: RegressionWorld) {
  expect(this.stash.doctors.length, `branch doctors for «Asrul» (${this.stash.searchUrl})`).toBeGreaterThan(0);
  const outside = this.stash.doctors.filter((d: any) => d.practic_locations && !d.practic_locations.includes(data.branch.name));
  expect(outside.map((d: any) => d.full_name)).toEqual([]);
  await expect(branch(this).tabPanel('Dokter').getByText(data.doctor.name, { exact: false }).first()).toBeVisible();
});
When('the guest opens the QA doctor\'s card', async function (this: RegressionWorld) {
  await Promise.all([this.page.waitForURL(/\/doctors\/dr-asrul/), branch(this).tabPanel('Dokter').getByText(data.doctor.name, { exact: false }).first().click()]);
});
Then('the QA doctor\'s profile opens', async function (this: RegressionWorld) {
  await expect(new DoctorProfilePage(this.f).nameHeading).toHaveText(data.doctor.name);
});

// ---- REG-RS-05 ----
Given('the guest opens the specialty list', async function (this: RegressionWorld) {
  const [response] = await Promise.all([this.f.browser.waitForResponse(/\/public\/specialities\?/), new SpecialitiesPage(this.f).open()]);
  const body = await response.json();
  this.stash.specialities = (body.data ?? body.specialities ?? []).map((s: any) => (s.attributes ?? s).name);
});
Then('{string} lists the specialties from the specialty API', async function (this: RegressionWorld, heading: string) {
  const s = new SpecialitiesPage(this.f);
  await expect(s.main.getByRole('heading', { name: heading })).toBeVisible();
  expect(this.stash.specialities.length).toBeGreaterThan(5);
  for (const name of this.stash.specialities.slice(0, 5)) await expect(s.speciality(name)).toBeVisible();
});
When('the guest opens the specialty {string}', async function (this: RegressionWorld, name: string) {
  await Promise.all([this.page.waitForURL(new RegExp(`/specialities/${data.speciality.slug}`)), new SpecialitiesPage(this.f).speciality(name).click()]);
});
Then('the specialty page shows its name and at least one doctor in {string}', async function (this: RegressionWorld, _n: string) {
  const s = new SpecialitiesPage(this.f);
  await expect(s.main.getByRole('heading', { name: data.speciality.name, level: 2 })).toBeVisible();
  await expect(s.doctorsCountHeading).toBeVisible();
  const count = Number((await s.doctorsCountHeading.innerText()).split(' ')[0]);
  this.stash.doctorCount = count;
  expect(count, `«N Dokter» on the «${data.speciality.name}» page`).toBeGreaterThan(0);
});
When('the guest clicks {string} on the specialty page', async function (this: RegressionWorld, button: string) {
  const s = new SpecialitiesPage(this.f);
  const [response] = await Promise.all([
    this.f.browser.waitForResponse(new RegExp(`/public/doctors\\?.*speciality_id=${data.speciality.slug}`)),
    s.main.getByRole('button', { name: button }).click(),
  ]);
  this.stash.doctors = ((await response.json()).data ?? []).map((d: any) => d.attributes ?? d);
});
Then('the doctor list of that specialty shows the doctors from the doctor API', async function (this: RegressionWorld) {
  await expect(this.page).toHaveURL(new RegExp(`/doctors/specialist/${data.speciality.slug}`));
  const doctors: any[] = this.stash.doctors;
  expect(doctors.length, `doctor API for «${data.speciality.name}»`).toBeGreaterThan(0);
  const other = doctors.filter((d) => !String(d.specialities ?? d.speciality ?? '').startsWith(data.speciality.name));
  expect(other.map((d) => d.full_name), `doctors outside «${data.speciality.name}»`).toEqual([]);
  // Names checked on screen; the blacklisted «dr Budi (Don't Use)» is skipped (CLAUDE.md, never used in tests).
  const shown = doctors.map((d) => d.full_name as string).filter((n) => !/budi.*don.?t use/i.test(n)).slice(0, 3);
  const main = this.page.locator('main').first();
  for (const name of shown) await expect(main.getByText(name, { exact: true }).first(), `card of ${name}`).toBeVisible();
  checkedData([`«${data.speciality.name}» page: ${this.stash.doctorCount} Dokter`, `doctor API rows: ${doctors.length}`, ...shown.map((n) => `card: ${n}`)]);
});

// ---- REG-FU-01 ----
Given('the guest opens the featured services page', async function (this: RegressionWorld) {
  await fu(this).open();
});
Then('the page says {string} and shows {int} facility cards', async function (this: RegressionWorld, text: string, count: number) {
  await expect(fu(this).totalText).toHaveText(text);
  await expect(fu(this).cards).toHaveCount(count);
});
Then('the hero carousel shows a counter and thumbnails', async function (this: RegressionWorld) {
  await expect(fu(this).heroCounter).toHaveText(/^1 \/ \d+$/);
  expect(await fu(this).thumbnails.count()).toBeGreaterThan(1);
});
When('the guest moves the hero carousel forward', async function (this: RegressionWorld) {
  await fu(this).nextPhotoButton.click();
});
Then('the hero counter shows {string}', async function (this: RegressionWorld, _pattern: string) {
  await expect(fu(this).heroCounter).toHaveText(/^2 \/ \d+$/);
});

// ---- REG-FU-02 ----
When('the guest clicks the field chip {string}', async function (this: RegressionWorld, field: string) {
  await fu(this).fieldChip(field).click();
  await expect(fu(this).fieldChip(field)).toHaveAttribute('aria-pressed', 'true');
});
Then('the number of cards equals the count on the chip', async function (this: RegressionWorld) {
  const chipText = await fu(this).fieldChip(data.featuredServices.field).innerText();
  const count = Number(chipText.trim().split(/\s+/).pop());
  expect(count).toBeGreaterThan(0);
  await expect(fu(this).cards).toHaveCount(count);
});
Then('all {int} facility cards show again', async function (this: RegressionWorld, count: number) {
  await expect(fu(this).cards).toHaveCount(count);
});
Then('the sum of the field chip counts compared with «Semua» is noted', async function (this: RegressionWorld) {
  const texts = await fu(this).fieldGroup.getByRole('button').allInnerTexts();
  const counts = texts.map((t) => Number(t.trim().split(/\s+/).pop()));
  const [all, ...fields] = counts;
  this.attach(`HW-048 open question (TC «Perlu verifikasi», awaiting PO): field chips add up to ${fields.reduce((a, b) => a + b, 0)} while «Semua» shows ${all}. Chips: ${texts.map((t) => t.replace(/\s+/g, ' ')).join(' · ')}`, 'text/plain');
});

// ---- REG-FU-03 ----
When('the guest opens the facility {string}', async function (this: RegressionWorld, name: string) {
  await Promise.all([this.page.waitForURL(/\/featured-services\/[a-z-]+/), fu(this).card(name).click()]);
});
Then('the detail page {string} shows the title {string} with its description', async function (this: RegressionWorld, path: string, title: string) {
  const d = new FeaturedServiceDetailPage(this.f);
  await expect(this.page).toHaveURL(new RegExp(`${escapeRegExp(path)}$`));
  await expect(d.main.getByRole('heading', { name: title }).first()).toBeVisible();
  expect((await d.main.innerText()).length, 'detail has a description').toBeGreaterThan(200);
});
Then('the detail lists at least one Hermina hospital and one doctor link that opens a doctor profile', async function (this: RegressionWorld) {
  const d = new FeaturedServiceDetailPage(this.f);
  await expect(d.main.getByText(/Hermina \w+/).first()).toBeVisible();
  const doctor = d.doctorLinks.first();
  await expect(doctor, 'a related doctor link').toBeVisible({ timeout: 15_000 });
  const href = await doctor.getAttribute('href');
  const response = await this.page.request.get(new URL(href!, urls.web).href);
  expect(response.status(), `doctor link ${href}`).toBe(200);
});
