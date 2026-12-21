// Hermina Pasien Dashboard: profiles, insurance, appointments — REG-PP-01 … 06.
import { Given, Then, When } from '@cucumber/cucumber';
import { expect } from '../../support/bdd-expect';
import type { RegressionWorld } from '../../support/world';
import { PatientDashboardPage, InsuranceFormPage, AppointmentsPage, SitePage } from '../../pages';
import { account, data } from '../../testdata';
import { syntheticCardJpeg } from '../../utils/card-image';
import { checkedData } from '../../support/evidence';

const dash = (w: RegressionWorld) => new PatientDashboardPage(w.f);
const appts = (w: RegressionWorld) => new AppointmentsPage(w.f);

// ---- REG-PP-01 ----
Given('the patient opens the dashboard from the header {string}', async function (this: RegressionWorld, name: string) {
  await new SitePage(this.f).openPath('');
  const [response] = await Promise.all([this.f.browser.waitForResponse(/\/api\/v1\/profiles\?/), new SitePage(this.f).banner.getByRole('button', { name }).click()]);
  this.stash.profiles = ((await response.json()).data ?? []).map((p: any) => p.attributes ?? p);
  await dash(this).profileListHeading.waitFor();
});
Then('{string} shows the account name and email', async function (this: RegressionWorld, heading: string) {
  await expect(dash(this).main.getByRole('heading', { name: heading })).toBeVisible();
  await expect(dash(this).main.getByRole('heading', { name: data.patient.displayName, level: 5 })).toBeVisible();
  await expect(dash(this).main.getByText(account(data.accounts.patient).username, { exact: true })).toBeVisible();
});
Then('the side menu has {string}, {string} with {string}, {string}, {string}, then {string} and {string}', async function (this: RegressionWorld, profil: string, riwayat: string, a: string, b: string, c: string, pengaturan: string, keluar: string) {
  const d = dash(this);
  for (const link of [profil, a, b, c]) await expect(d.menuLink(link)).toBeVisible();
  await expect(d.menuItem(riwayat)).toBeVisible();
  await expect(d.menuItem(pengaturan)).toBeVisible();
  await expect(d.main.getByRole('button', { name: keluar })).toBeVisible();
});
Then('{string} shows every profile from the profile API with its birth date and insurance count', async function (this: RegressionWorld, heading: string) {
  await expect(dash(this).main.getByRole('heading', { name: heading })).toBeVisible();
  const names = this.stash.profiles.map((p: any) => (p.full_name ?? `${p.first_name} ${p.last_name ?? ''}`).trim());
  expect(names).toEqual(expect.arrayContaining([data.patient.profileName, data.secondProfile.fullName]));
  await expect(dash(this).profileNames).toHaveText(names);
  await expect(dash(this).main.getByText(/^\d+ Jaminan$/)).toHaveCount(names.length);
  // Second profile card («Neil Auto»): birth date as «05 Jul 1992» and «1 Jaminan» (fixture data.secondProfile / data.insurance).
  const [day, month, year] = data.secondProfile.birthDate.split('/');
  const shortMonth = new Date(Number(year), Number(month) - 1, Number(day)).toLocaleDateString('en-GB', { month: 'short' });
  await expect(dash(this).main).toContainText(new RegExp(`${data.secondProfile.fullName}\\s*${day} ${shortMonth} ${year}\\s*1 Jaminan`));
});
Then('{string} and {string} show', async function (this: RegressionWorld, a: string, b: string) {
  await expect(dash(this).main.getByRole('button', { name: a })).toBeVisible();
  await expect(dash(this).main.getByRole('button', { name: b })).toBeVisible();
});

// ---- REG-PP-02 ----
Given('the patient opens the dashboard', async function (this: RegressionWorld) {
  const [response] = await Promise.all([this.f.browser.waitForResponse(/\/api\/v1\/profiles\?/), dash(this).openAndWaitForProfiles()]);
  this.stash.profiles = ((await response.json()).data ?? []).map((p: any) => p.attributes ?? p);
});
When('the patient opens the second profile', async function (this: RegressionWorld) {
  this.stash.detail = await dash(this).openProfile(data.secondProfile.fullName);
});
Then('{string} shows the second profile\'s NIK, email, name, birth date, phone and gender', async function (this: RegressionWorld, _h: string) {
  const d = this.stash.detail;
  const p = data.secondProfile;
  // NIK and phone are what the QA lead saved on the profile (not in test-data.json): the form must show the saved values.
  const saved = (this.stash.profiles ?? []).find((x: any) => x.full_name === p.fullName);
  expect(saved, `profile «${p.fullName}» in the profile API (rebuild: npm run bdd:accounts)`).toBeTruthy();
  expect(saved.nik, 'NIK saved on the profile').toMatch(/^\d{16}$/);
  await expect(d.field('NIK')).toHaveValue(saved.nik);
  await expect(d.field('Email')).toHaveValue(p.email);
  await expect(d.field('Nama')).toHaveValue(p.fullName);
  await expect(d.field('Tanggal Lahir')).toHaveValue(p.birthDate.replace(/\//g, '-'));
  await expect(d.field('No Telpon')).toHaveValue(saved.mobile_phone);
  await expect(d.dialog).toContainText(p.gender);
});
Then('{string} lists the reserved insurance with its member number', async function (this: RegressionWorld, heading: string) {
  const d = this.stash.detail;
  await expect(d.dialog.getByRole('heading', { name: heading })).toBeVisible();
  await expect(d.dialog, `reserved insurance «${data.insurance.provider}» (rebuild: npm run bdd:accounts)`).toContainText(data.insurance.provider);
  await expect(d.dialog).toContainText(data.insurance.memberNo);
});
Then('{string}, {string} and {string} show', async function (this: RegressionWorld, a: string, b: string, c: string) {
  const d = this.stash.detail;
  await expect(d.addInsuranceButton).toBeVisible();
  for (const name of [b, c]) await expect(d.dialog.getByRole('button', { name })).toBeVisible();
  void a;
});

// ---- REG-PP-03 ----
Given('the new profile is not on the account', async function (this: RegressionWorld) {
  await expect(dash(this).profileCard(data.secondProfile.fullName), 'profile list loaded').toBeVisible();
  await expect(dash(this).profileCard(data.newProfile.fullName), 'Before hook removed leftovers').toHaveCount(0);
});
When('the patient opens {string} and fills the new profile without ticking the terms', async function (this: RegressionWorld, _b: string) {
  await dash(this).startAddProfile();
  await dash(this).fillProfile(data.newProfile, { acceptTerms: false });
});
When('the patient ticks the terms', async function (this: RegressionWorld) {
  await dash(this).termsCheckbox.check();
});
When('the patient sends the new profile', async function (this: RegressionWorld) {
  this.cleanup.profileNames.push(data.newProfile.fullName);
  this.stash.createStatus = await dash(this).submitProfile();
});
Then('the profile API answers 201 and the new profile shows in {string}', async function (this: RegressionWorld, _list: string) {
  expect(this.stash.createStatus.status, `create profile: ${this.stash.createStatus.body}`).toBe(201);
  await expect(dash(this).profileCard(data.newProfile.fullName)).toBeVisible();
});

// ---- REG-PP-04 ----
Given('the patient has a throwaway profile for this test', async function (this: RegressionWorld) {
  const d = await dash(this).openAndWaitForProfiles();
  await expect(d.profileCard(data.secondProfile.fullName), 'profile list loaded').toBeVisible();
  if (!(await d.profileCard(data.insuranceProfile.fullName).count())) {
    await d.startAddProfile();
    await d.fillProfile(data.insuranceProfile);
    this.cleanup.profileNames.push(data.insuranceProfile.fullName);
    const created = await d.submitProfile();
    expect(created.status, `throwaway profile created: ${created.body}`).toBe(201);
  } else this.cleanup.profileNames.push(data.insuranceProfile.fullName);
  await d.openAndWaitForProfiles();
});
When('the patient opens that profile and clicks {string}', async function (this: RegressionWorld, _b: string) {
  const detail = await dash(this).openProfile(data.insuranceProfile.fullName);
  await detail.addInsuranceButton.click();
  await new InsuranceFormPage(this.f).dialog.waitFor();
  this.stash.detail = detail;
});
Then('the BPJS note {string} shows', async function (this: RegressionWorld, text: string) {
  const f = new InsuranceFormPage(this.f);
  await expect(f.dialog).toContainText(text);
  await expect(f.mobileJknLink).toHaveAttribute('href', /app\.bpjs\.mobile/);
});
When('the patient fills the new insurance with both card photos without ticking the terms', async function (this: RegressionWorld) {
  const ins = data.newInsurance;
  const browser = this.context.browser()!;
  await new InsuranceFormPage(this.f).fill(ins, await syntheticCardJpeg(browser, 'depan', ins.memberName, ins.memberNo), await syntheticCardJpeg(browser, 'belakang', ins.memberName, ins.memberNo), { acceptTerms: false });
});
When('the patient ticks the insurance terms and saves', async function (this: RegressionWorld) {
  const f = new InsuranceFormPage(this.f);
  await f.termsCheckbox.check();
  this.stash.insuranceStatus = await f.save();
});
Then('the insurance API answers 201 and the new insurance shows under {string}', async function (this: RegressionWorld, _h: string) {
  expect(this.stash.insuranceStatus).toBe(201);
  const detail = await dash(this).openAndWaitForProfiles().then((d) => d.openProfile(data.insuranceProfile.fullName));
  await expect(detail.dialog).toContainText(data.newInsurance.provider);
  await expect(detail.dialog).toContainText(data.newInsurance.memberNo);
});

// ---- REG-PP-05 / 06 ---- («the patient opens "Janji Temu Dokter"» lives in appointments.steps.ts with the other «opens» targets)
export async function openAppointmentsFromMenu(w: RegressionWorld) {
  await dash(w).open();
  const [response] = await Promise.all([w.f.browser.waitForResponse(/\/api\/v1\/appointments\?.*status=upcoming/), dash(w).menuLink('Janji Temu Dokter').click()]);
  w.stash.upcoming = (await response.json()).data ?? [];
  await appts(w).title.waitFor();
}
Given('the patient opens {string} on {string}', async function (this: RegressionWorld, _page: string, tab: string) {
  await appts(this).open(tab === 'Terselesaikan' ? 'completed' : 'upcoming');
});
Then('the URL keeps {string} and {string} is selected', async function (this: RegressionWorld, query: string, tab: 'Mendatang') {
  await expect(this.page).toHaveURL(new RegExp(query.replace('?', '\\?')));
  await expect(appts(this).tab(tab)).toBeChecked();
});
Then('{string} shows the upcoming bookings from the API or {string}', async function (this: RegressionWorld, _tab: string, empty: string) {
  if (this.stash.upcoming.length === 0) await expect(appts(this).noData).toHaveText(empty);
  else await expect(appts(this).detailButtons).toHaveCount(this.stash.upcoming.length);
});
When('the patient switches to {string}', async function (this: RegressionWorld, tab: 'Terselesaikan') {
  const response = await appts(this).switchTo(tab);
  this.stash.completed = (await response.json()).data ?? [];
});
Then('the URL keeps {string}', async function (this: RegressionWorld, query: string) {
  await expect(this.page).toHaveURL(new RegExp(query.replace('?', '\\?')));
});
Then('at least one finished booking shows status {string} with the doctor, specialty, hospital, date, hour and {string}', async function (this: RegressionWorld, status: string, detail: string) {
  expect(this.stash.completed.length, 'finished bookings fixture (a cancelled QA booking; rebuild: run REG-JT-04)').toBeGreaterThan(0);
  const card = appts(this).bookingCard(data.doctor.name, status);
  await expect(card).toBeVisible();
  await expect(card).toContainText(data.doctor.speciality);
  await expect(card).toContainText(data.doctor.hospital);
  await expect(card).toContainText(/\d{1,2} \w+ \d{4}/);
  await expect(card).toContainText(/\d{2}:\d{2}-\d{2}:\d{2}/);
  await expect(card.getByRole('button', { name: detail })).toBeVisible();
});
When('the patient opens the first {string}', async function (this: RegressionWorld, _b: string) {
  await appts(this).openFirstDetail();
  this.stash.detailText = await appts(this).detailDialog.innerText();
});
Then('the detail shows the doctor, {string}, specialty, date, hour, {string}, {string} and {string}', async function (this: RegressionWorld, _with: string, pasien: string, payment: string, queue: string) {
  const d = appts(this).detailDialog;
  await expect(d.getByRole('heading', { name: 'Detail Janji Temu' })).toBeVisible();
  await expect(d).toContainText(new RegExp(`Janji temu dengan\\s*${data.doctor.name.replace(/[.]/g, '\\.')}\\s*di\\s*${data.doctor.hospital}`));
  await expect(d).toContainText(data.doctor.speciality);
  await expect(d).toContainText(/\d{1,2} \w+ \d{4}/);
  await expect(d).toContainText(/\d{2}:\d{2}-\d{2}:\d{2}/);
  await expect(d).toContainText(new RegExp(`${pasien}\\s*${data.secondProfile.fullName}`));
  await expect(d).toContainText(new RegExp(`${payment}\\s*\\w+`));
  await expect(d).toContainText(new RegExp(`${queue}\\s*[\\d-]+`));
});
Then('the URL carries {string}', async function (this: RegressionWorld, _q: string) {
  await expect(this.page).toHaveURL(/[?&]detail=[0-9a-f-]{36}/);
  this.stash.detailUrl = this.page.url();
});
Then('the detail is closed and the appointment list shows', async function (this: RegressionWorld) {
  // A positive anchor first (the list is back), then the dialog is gone.
  await expect(appts(this).title).toBeVisible();
  await expect(appts(this).detailDialog).toBeHidden();
  checkedData([`URL after reload: ${new URL(this.page.url()).pathname}${new URL(this.page.url()).search}`]);
});
When('the patient closes the detail', async function (this: RegressionWorld) {
  await appts(this).detailCloseButton.click();
});
Then('the detail is hidden', async function (this: RegressionWorld) {
  await expect(appts(this).detailDialog).toBeHidden();
  await expect(appts(this).title).toBeVisible();
});
