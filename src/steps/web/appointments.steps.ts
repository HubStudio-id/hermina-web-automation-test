// Buat Janji (booking panel, confirmation, duplicate) and the guest sign-in panel — REG-JT-01 … 06.
import { openAppointmentsFromMenu } from './patient-portal.steps';
import { Given, Then, When } from '@cucumber/cucumber';
import { expect } from '../../support/bdd-expect';
import type { RegressionWorld } from '../../support/world';
import { DoctorProfilePage, AppointmentsPage } from '../../pages';
import { data } from '../../testdata';
import { jakartaDate, indonesianDay, englishLongDate, minutes, scheduleRanges } from '../../support/step-helpers';
import { evidence } from '../../support/evidence';

const doc = (w: RegressionWorld) => new DoctorProfilePage(w.f);

/** First date ≥ bookingDaysAhead whose calendar cell is enabled, with the schedule ranges of that weekday. */
async function bookingDate(w: RegressionWorld, from = data.doctor.bookingDaysAhead) {
  const p = doc(w);
  await p.scheduleRows(data.doctor.clinic).first().waitFor(); // allInnerTexts() does not wait for the rows to render
  const rows = await p.scheduleRows(data.doctor.clinic).allInnerTexts();
  for (let d = from; d < from + 14; d++) {
    const iso = jakartaDate(d);
    const cell = p.dateCell(iso);
    if (!(await cell.count()) || /ant-picker-cell-disabled/.test((await cell.getAttribute('class')) ?? '')) continue;
    const row = rows.find((r) => r.startsWith(indonesianDay(iso)));
    if (row && scheduleRanges(row).length) return { iso, ranges: scheduleRanges(row) };
  }
  throw new Error('no bookable date with a schedule in the next two weeks: check the QA doctor schedule (catalog «dr. Asrul Muhadi»)');
}

/** Hour labels «HH:MM - HH:MM» of the slot API response, and the ones inside the doctor's schedule that day. */
async function slotLabels(w: RegressionWorld, iso: string, ranges: [number, number][]) {
  const p = doc(w);
  const [response] = await Promise.all([w.f.browser.waitForResponse(new RegExp(`/schedules/slots\\?date=${iso}`)), p.dateCell(iso).click()]);
  const body = await response.json();
  // «Jam Konsultasi» is a virtual list (only ~10 options render), so the labels come from the slot API it is built from;
  // the dropdown shows each slot as «HH:MM - HH:MM».
  const labels: string[] = (body.data ?? []).filter((s: any) => s.status === 'Available').map((s: any) => `${s.from_time} - ${s.to_time}`);
  await p.openHours();
  await expect(p.hourOptions.first(), '«Jam Konsultasi» lists the API slots').toHaveText(labels[0] ?? 'no slot');
  await p.closeDropdown();
  const inside = (l: string) => { const s = minutes(l.slice(0, 5)); return ranges.some(([a, b]) => s >= a && s < b); };
  return { body, labels, inside: labels.filter(inside), outside: labels.filter((l) => !inside(l)) };
}

Given('the patient opens the QA doctor\'s booking panel', async function (this: RegressionWorld) {
  await doc(this).openForBooking(data.doctor.slug);
});

// ---- REG-JT-01 ----
Then('{string} shows {string} and {string} is chosen', async function (this: RegressionWorld, _label: string, hospital: string, clinic: string) {
  const p = doc(this);
  await expect(p.selectWrapper(p.locationSelect)).toContainText(hospital);
  await expect(p.clinicRadio(clinic)).toBeChecked();
});
Then('the calendar says {string}, marks today and disables past dates', async function (this: RegressionWorld, note: string) {
  const p = doc(this);
  await expect(p.main.getByText(note)).toBeVisible();
  await expect(p.todayCell).toHaveAttribute('title', jakartaDate());
  const yesterday = p.dateCell(jakartaDate(-1));
  if (await yesterday.count()) await expect(yesterday).toHaveClass(/ant-picker-cell-disabled/);
  const beyond = p.dateCell(jakartaDate(31));
  if (await beyond.count()) await expect(beyond, 'day 31 is beyond the 30-day window').toHaveClass(/ant-picker-cell-disabled/);
});
When('the patient chooses the booking date', async function (this: RegressionWorld) {
  this.stash.date = await bookingDate(this);
  this.stash.slots = await slotLabels(this, this.stash.date.iso, this.stash.date.ranges);
});
Then('{string} lists hours for that date from the slot API', function (this: RegressionWorld, _label: string) {
  expect(this.stash.slots.labels.length, `hours for ${this.stash.date.iso}`).toBeGreaterThan(0);
  expect(this.stash.slots.inside.length, 'at least one hour inside the doctor\'s schedule that day').toBeGreaterThan(0);
});
Then('hours outside the doctor\'s schedule for that day are noted', function (this: RegressionWorld) {
  const { outside, labels } = this.stash.slots;
  this.attach(`HW-027 open question (TC «Perlu verifikasi», awaiting PO): ${outside.length} of ${labels.length} hours on ${this.stash.date.iso} (${indonesianDay(this.stash.date.iso)}) are outside the schedule ${JSON.stringify(this.stash.date.ranges.map(([a, b]: number[]) => `${String(a / 60 | 0).padStart(2, '0')}:${String(a % 60).padStart(2, '0')}-${String(b / 60 | 0).padStart(2, '0')}:${String(b % 60).padStart(2, '0')}`))}; first ones: ${outside.slice(0, 5).join(', ')}`, 'text/plain');
});

// ---- REG-JT-02 ----
When('the patient chooses the booking date and an hour inside the schedule', async function (this: RegressionWorld) {
  this.stash.date = await bookingDate(this);
  this.stash.slots = await slotLabels(this, this.stash.date.iso, this.stash.date.ranges);
  await doc(this).chooseHour(this.stash.slots.inside[0]);
});
Then('{string} is disabled', async function (this: RegressionWorld, name: string) {
  await expect(this.page.getByRole('button', { name }).last()).toBeDisabled();
});
Then('{string} is enabled', async function (this: RegressionWorld, name: string) {
  await expect(this.page.getByRole('button', { name }).last()).toBeEnabled();
});
When('the patient chooses the second profile as patient', async function (this: RegressionWorld) {
  await doc(this).choosePatient(data.secondProfile.fullName);
});

// ---- REG-JT-03 ----
When('the patient opens {string}', async function (this: RegressionWorld, name: string) {
  const p = doc(this);
  if (name === 'Pilih Pasien') {
    const [response] = await Promise.all([this.f.browser.waitForResponse(/\/api\/v1\/profiles\?/).catch(() => null), p.openPatientOptions()]);
    this.stash.profilesResponse = response;
  } else if (name === 'Metode Bayar') await p.openPaymentOptions();
  else if (name === 'Janji Temu Dokter') await openAppointmentsFromMenu(this);
  else throw new Error(`unknown control «${name}»`);
});
Then('the options are every profile on the account plus {string}', async function (this: RegressionWorld, add: string) {
  const p = doc(this);
  const texts = (await p.openOptions.allInnerTexts()).map((t) => t.trim());
  const dropdownText = await this.page.locator('.ant-select-dropdown:not(.ant-select-dropdown-hidden)').last().innerText();
  for (const name of [data.secondProfile.fullName, data.patient.profileName]) expect(texts, `profile «${name}» in «Pilih Pasien»`).toContain(name);
  expect(dropdownText).toContain(add);
  const dropdown = this.page.locator('.ant-select-dropdown:not(.ant-select-dropdown-hidden)').last();
  await evidence(this, { highlight: [...[data.secondProfile.fullName, data.patient.profileName].map((n) => p.openOptions.filter({ hasText: n })), dropdown.getByText(add, { exact: false })] });
  await p.closeDropdown();
});
Then('{string} shows {string}', async function (this: RegressionWorld, label: string, value: string) {
  if (label !== 'Metode Bayar') throw new Error(`unknown field «${label}»`);
  await expect(doc(this).paymentValue).toHaveText(value);
});
Then('the payment options include {string} and {string}', async function (this: RegressionWorld, a: string, b: string) {
  const texts = (await doc(this).openOptions.allInnerTexts()).map((t) => t.trim());
  expect(texts).toEqual(expect.arrayContaining([a, b]));
});

// ---- REG-JT-04 (+ HW-035) ----
async function book(w: RegressionWorld, hour: string) {
  const p = doc(w);
  await p.chooseHour(hour);
  await p.choosePatient(data.secondProfile.fullName);
  await p.startBooking();
  w.stash.confirmText = await p.confirmDialog.innerText();
  return p.confirmBooking();
}
When('the patient books the next free hour inside the schedule for the second profile, paying {string}', async function (this: RegressionWorld, method: string) {
  const p = doc(this);
  await expect(p.paymentValue).toHaveText(method);
  this.stash.date = await bookingDate(this);
  this.stash.slots = await slotLabels(this, this.stash.date.iso, this.stash.date.ranges);
  expect(this.stash.slots.inside.length, 'a free hour inside the schedule').toBeGreaterThan(0);
  this.stash.hour = this.stash.slots.inside[0];
  const response = await book(this, this.stash.hour);
  const body = await response.json().catch(() => ({}));
  expect(response.status, `create appointment: ${JSON.stringify(body).slice(0, 200)}`).toBeLessThan(300);
  const id = body?.data?.attributes?.slug ?? body?.data?.attributes?.uuid ?? body?.data?.id;
  this.cleanup.appointmentIds.push(String(id));
  this.stash.appointment = body?.data?.attributes ?? {};
});
Then('the confirmation dialog showed the doctor, payment method, clinic, date, hour, patient and hospital', function (this: RegressionWorld) {
  const t: string = this.stash.confirmText;
  for (const v of [data.doctor.name, data.doctor.bookingPaymentMethod, data.doctor.clinic, englishLongDate(this.stash.date.iso), this.stash.hour.slice(0, 5), data.secondProfile.fullName, data.doctor.hospital]) {
    expect(t, `«Konfirmasi Janji Temu» shows «${v}»`).toContain(v);
  }
});
Then('the {string} dialog says the queue number is sent by email and WhatsApp', async function (this: RegressionWorld, title: string) {
  const dlg = doc(this).successDialog;
  await expect(dlg).toBeVisible();
  await expect(dlg).toContainText(title);
  await expect(dlg).toContainText(/nomor antrian/i);
  await expect(dlg).toContainText(/email/i);
  await expect(dlg).toContainText(/WhatsApp/i);
});
When('the patient opens the booking from {string}', async function (this: RegressionWorld, _btn: string) {
  await Promise.all([this.page.waitForURL(/doctors-appointment\?status=upcoming/), doc(this).seeAppointmentButton.click()]);
});
Then('the booking shows under {string} and its detail shows {string} and {string} {string}', async function (this: RegressionWorld, tab: string, queue: string, paymentLabel: string, method: string) {
  const a = new AppointmentsPage(this.f);
  await expect(a.tab(tab as 'Mendatang')).toBeChecked();
  const card = a.bookingCard(data.doctor.name, englishLongDate(this.stash.date.iso));
  await expect(card).toBeVisible();
  await evidence(this, { label: `booking under «${tab}»`, highlight: [a.tab(tab as 'Mendatang'), card] });
  await Promise.all([this.f.browser.waitForResponse(/\/api\/v1\/appointments\/[0-9a-f-]{36}/), card.getByRole('button', { name: 'Detail Janji Temu' }).click()]);
  const detail = a.detailDialog;
  await expect(detail).toContainText(data.secondProfile.fullName);
  await expect(detail).toContainText(new RegExp(`${paymentLabel}\\s*${method}`));
  await expect(detail).toContainText(new RegExp(`${queue}\\s*\\S+`));
  await evidence(this, { label: 'detail', highlight: [detail.getByText(data.secondProfile.fullName, { exact: false }), detail.getByText(method, { exact: false }), detail.getByText(queue, { exact: false })] });
  await a.detailCloseButton.click();
});
When('the patient books the same doctor, date and profile again at another hour', async function (this: RegressionWorld) {
  const p = await doc(this).openForBooking(data.doctor.slug);
  const slots = await slotLabels(this, this.stash.date.iso, this.stash.date.ranges);
  const other = slots.inside.find((l) => l !== this.stash.hour);
  expect(other, 'another free hour the same day').toBeTruthy();
  const response = await book(this, other!);
  this.stash.duplicate = { status: response.status, body: await response.json().catch(() => ({})) };
  if (response.status < 300) this.cleanup.appointmentIds.push(String(this.stash.duplicate.body?.data?.attributes?.slug ?? this.stash.duplicate.body?.data?.id));
  void p;
});
Then('the booking API answers 422 with the duplicate-booking message', async function (this: RegressionWorld) {
  const expected = `Profil pasien ${data.secondProfile.fullName} sudah memiliki janji temu dengan ${data.doctor.name} di tanggal tersebut.`;
  expect(this.stash.duplicate.status, JSON.stringify(this.stash.duplicate.body).slice(0, 300)).toBe(422);
  await expect(this.page.getByText(expected, { exact: false }).first()).toBeVisible();
});
Then('still only one booking with the QA doctor on that date shows under {string}', async function (this: RegressionWorld, _tab: string) {
  const a = await new AppointmentsPage(this.f).open('upcoming');
  await expect(a.title).toBeVisible();
  await expect(a.bookingCard(data.doctor.name, englishLongDate(this.stash.date.iso))).toBeVisible();
  const cards = a.main.getByText(englishLongDate(this.stash.date.iso), { exact: true });
  await expect(cards).toHaveCount(1);
});

// ---- REG-JT-06 ----
Then('the right panel shows {string} with Google, Apple, Passkey, email and password, {string} and {string}', async function (this: RegressionWorld, heading: string, signIn: string, register: string) {
  const p = doc(this);
  await expect(p.main.getByRole('heading', { name: heading })).toBeVisible();
  for (const b of [/Masuk atau Daftar dengan Google$/, /Masuk atau Daftar dengan Apple$/, /^Masuk dengan Passkey$/]) await expect(p.main.getByRole('button', { name: b })).toBeVisible();
  await expect(p.main.getByRole('textbox', { name: /Email$/ })).toBeVisible();
  await expect(p.main.getByRole('textbox', { name: /Password$/ })).toBeVisible();
  await expect(p.main.getByRole('button', { name: signIn })).toBeVisible();
  await expect(p.main.getByRole('button', { name: register })).toBeVisible();
});
Then('no booking control is shown', async function (this: RegressionWorld) {
  await expect(doc(this).main.getByRole('heading', { name: 'Masuk ke Akun Anda' })).toBeVisible();
  await expect(doc(this).bookButton).toHaveCount(0);
  await expect(doc(this).main.getByRole('heading', { name: 'Pilih Lokasi Praktik' })).toHaveCount(0);
});
Then('the schedule on the left still shows', async function (this: RegressionWorld) {
  await expect(doc(this).weekNote).toBeVisible();
  await expect(doc(this).scheduleRows(data.doctor.clinic).first(), `«${data.doctor.clinic}» schedule rows`).toBeVisible();
});
