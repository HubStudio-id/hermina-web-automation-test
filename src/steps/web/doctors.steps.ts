// Cari Dokter: list, search, filter, profile, favorite — REG-DOK-01 … 05.
import { Given, Then, When } from '@cucumber/cucumber';
import { expect } from '../../support/bdd-expect';
import type { RegressionWorld } from '../../support/world';
import { DoctorsPage, DoctorProfilePage } from '../../pages';
import { data } from '../../testdata';
import { currentWeekRange } from '../../support/step-helpers';

const list = (w: RegressionWorld) => new DoctorsPage(w.f);
const profile = (w: RegressionWorld) => new DoctorProfilePage(w.f);
const attrs = (d: any) => d.attributes ?? d;

// ---- REG-DOK-01 ----
Then('the list shows at least 10 doctor cards from the doctor API', async function (this: RegressionWorld) {
  // Re-open while listening, so the cards can be compared with the API answer.
  const [response] = await Promise.all([this.f.browser.waitForResponse(/\/public\/doctors\?page=1/), list(this).open()]);
  this.stash.doctors = ((await response.json()).data ?? []).map(attrs);
  expect(this.stash.doctors.length, 'doctors returned by /public/doctors').toBeGreaterThanOrEqual(10);
  for (const d of this.stash.doctors.slice(0, 10)) await expect(list(this).main.getByText(d.full_name.trim(), { exact: false }).first()).toBeVisible();
});
Then('each of the first cards shows its doctor\'s specialty and hospital from the API', async function (this: RegressionWorld) {
  for (const d of this.stash.doctors.slice(0, 5)) {
    // The deepest block that holds both the name and the specialty is the card.
    const card = list(this).main.locator('div, a').filter({ hasText: d.full_name.trim() }).filter({ hasText: d.speciality }).filter({ hasText: d.practic_locations[0] }).last();
    await expect(card, `${d.full_name.trim()} shows «${d.speciality}»`).toBeVisible();
    await expect(card).toContainText(d.practic_locations[0]);
  }
});
Then('the search box, {string} and {string} show above the list', async function (this: RegressionWorld, filter: string, search: string) {
  await expect(list(this).searchBox).toBeVisible();
  await expect(list(this).main.getByRole('button', { name: filter })).toBeVisible();
  await expect(list(this).main.getByRole('button', { name: new RegExp(`${search}$`) })).toBeVisible();
});

// ---- REG-DOK-02 ----
When('the guest searches the doctor list for the QA doctor', async function (this: RegressionWorld) {
  const response = await list(this).search(data.doctor.searchKeyword);
  this.stash.searchUrl = response.url;
  this.stash.doctors = ((await response.json()).data ?? []).map(attrs);
});
Then('every doctor returned matches the keyword', async function (this: RegressionWorld) {
  expect(this.stash.doctors.length, 'search returns at least the QA doctor').toBeGreaterThan(0);
  const keyword = data.doctor.searchKeyword.toLowerCase();
  const mismatches = this.stash.doctors.filter((d: any) => ![d.full_name, d.speciality, ...(d.practic_locations ?? [])].join(' ').toLowerCase().includes(keyword));
  expect(mismatches.map((d: any) => d.full_name.trim()), 'doctors that do not match «Asrul»').toEqual([]);
});
Then('the card of dr. Asrul Muhadi, Sp.B shows {string}', async function (this: RegressionWorld, hospital: string) {
  await expect(list(this).main.getByText(`${data.doctor.speciality} ${data.doctor.name}`, { exact: false })).toBeVisible();
  await expect(list(this).main.getByText(hospital, { exact: true }).first()).toBeVisible();
});

// ---- REG-DOK-03 ----
When('the guest opens {string}', async function (this: RegressionWorld, button: string) {
  if (button === 'Filter') await list(this).openFilter();
  else throw new Error(`no opener for «${button}»`);
});
Then('{string} is disabled until a specialty is chosen', async function (this: RegressionWorld, select: string) {
  await expect(list(this).filterSelect(select as any)).toBeDisabled();
});
When('the guest filters by branch {string} and specialty {string}', async function (this: RegressionWorld, branch: string, speciality: string) {
  const l = list(this);
  await l.chooseInFilter('Pilih Cabang', branch);
  await l.chooseInFilter('Pilih Spesialis', speciality);
  await expect(l.filterSelect('Pilih Sub Spesialis'), 'sub-specialty enables once a specialty is chosen').toBeEnabled();
  const response = await l.applyFilter();
  this.stash.filterUrl = response.url;
  this.stash.doctors = ((await response.json()).data ?? []).map(attrs);
});
Then('every doctor returned practises at Hermina Kemayoran with specialty Anak \\(Pediatri)', async function (this: RegressionWorld) {
  expect(this.stash.doctors.length, `filtered doctors (${this.stash.filterUrl})`).toBeGreaterThan(0);
  const wrong = this.stash.doctors.filter((d: any) => !d.practic_locations?.includes(data.doctorFilter.branch) || !String(d.speciality).startsWith(data.doctorFilter.speciality));
  expect(wrong.map((d: any) => `${d.full_name.trim()} (${d.speciality}; ${d.practic_locations})`)).toEqual([]);
  await expect(list(this).main.getByText(this.stash.doctors[0].full_name.trim(), { exact: false }).first()).toBeVisible();
});

// ---- REG-DOK-04 / JT-06 ----
Given(/^the (guest|patient) opens the QA doctor's profile$/, async function (this: RegressionWorld, _who: string) {
  await profile(this).open(data.doctor.slug);
});
Then('the header shows the doctor\'s name, {string} and {string}', async function (this: RegressionWorld, speciality: string, hospital: string) {
  const p = profile(this);
  await expect(p.nameHeading).toHaveText(data.doctor.name);
  await expect(p.main.getByText(speciality, { exact: true }).first()).toBeVisible();
  await expect(p.main.getByRole('link', { name: hospital })).toHaveAttribute('href', /\/branch\/hermina-kemayoran/);
});
Then('{string} shows the current week\'s range', async function (this: RegressionWorld, note: string) {
  const p = profile(this);
  await expect(p.scheduleTab.getByText(note)).toBeVisible();
  await expect(p.weekRange).toHaveText(currentWeekRange());
});
Then('the {string} card lists hours for the days Minggu to Sabtu', async function (this: RegressionWorld, clinic: string) {
  const rows = profile(this).scheduleRows(clinic);
  await expect(rows.first(), `«${clinic}» schedule rendered`).toBeVisible();
  const days = (await rows.allInnerTexts()).map((t) => t.split(/\s/)[0]);
  expect(days).toEqual(['Minggu', 'Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu']);
  for (const t of await rows.allInnerTexts()) expect(t, `hours on «${t}»`).toMatch(/\d{2}:\d{2} - \d{2}:\d{2}/);
});

// ---- REG-DOK-05 ----
/** Liked = the heart icon is painted in the primary colour (unliked has no inline colour); checked 15 Dec 2026. */
export const isFavorite = async (w: RegressionWorld) => {
  const heart = profile(w).favoriteButton;
  await heart.waitFor();
  return heart.evaluate((el) => /--ant-color-primary/.test((el.querySelector('.anticon-heart') as HTMLElement | null)?.style.color ?? ''));
};
export const LIKE_API = /\/api\/v1\/doctors\/[^/]+\/(un)?like/;

When('the patient clicks the heart', async function (this: RegressionWorld) {
  await Promise.all([
    this.f.browser.waitForResponse(LIKE_API),
    profile(this).favoriteButton.click(),
  ]);
});
When('the patient reloads the profile', async function (this: RegressionWorld) {
  await profile(this).open(data.doctor.slug);
});
Then('the doctor is a favorite', async function (this: RegressionWorld) {
  expect(await isFavorite(this)).toBe(true);
});
Then('the doctor is not a favorite', async function (this: RegressionWorld) {
  expect(await isFavorite(this), 'not a favorite (the @unfavorite Before hook resets it)').toBe(false);
});
