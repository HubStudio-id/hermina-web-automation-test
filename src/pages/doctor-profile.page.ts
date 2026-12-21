// Doctor profile (/id/doctors/<slug>): header, «Jadwal»/«Profil» tabs, favorite heart, and the booking panel
// («Pilih Lokasi Praktik», «Pilih Poli», calendar, «Jam Konsultasi», «Pilih Pasien», «Metode Bayar», «Buat Janji»)
// or, for a guest, «Masuk ke Akun Anda».
import { BasePage, API, ANT } from './base.page';
import { urls } from '../testdata';

export class DoctorProfilePage extends BasePage {
  get main() { return this.screen.locator('main'); }
  get nameHeading() { return this.main.getByRole('heading', { level: 3 }).first(); }
  get hospitalLink() { return this.main.getByRole('link').first(); }
  tab(name: 'Jadwal' | 'Profil') { return this.main.getByRole('tab', { name }); }
  get scheduleTab() { return this.main.getByRole('tabpanel', { name: 'Jadwal' }); }
  get weekNote() { return this.scheduleTab.getByText('Jadwal berlaku untuk minggu ini'); }
  /** «14 Des - 20 Des 2026»-style range right after the week note. */
  get weekRange() { return this.scheduleTab.locator('strong').nth(1); }
  /** The clinic card in the schedule, e.g. «Klinik Bedah Umum Padma». */
  clinicCard(clinic: string) { return this.scheduleTab.getByRole('list').filter({ has: this.screen.getByRole('heading', { name: clinic }) }); }
  scheduleRows(clinic: string) { return this.clinicCard(clinic).getByRole('listitem').filter({ hasNotText: clinic }); }
  get favoriteButton() { return this.main.getByRole('button', { name: 'heart' }).first(); }

  // ---- booking panel (signed in) ----
  get locationSelect() { return this.main.getByRole('combobox', { name: 'Pilih Lokasi Praktik' }); }
  clinicRadio(clinic: string) { return this.main.getByRole('radio', { name: clinic }); }
  get thirtyDaysNote() { return this.main.getByText('Janji temu dapat dilakukan untuk 30 hari ke depan'); }
  get calendar() { return this.main.locator('.ant-picker-calendar, .ant-picker-panel').first(); }
  dateCell(iso: string) { return this.main.locator(`td[title="${iso}"]`); }
  get todayCell() { return this.main.locator('td.ant-picker-cell-today'); }
  get disabledPastCells() { return this.main.locator('td.ant-picker-cell-in-view.ant-picker-cell-disabled'); }
  get hourSelect() { return this.main.getByRole('combobox', { name: 'Jam Konsultasi' }); }
  get hourOptions() { return this.screen.locator(`${ANT.openDropdown} ${ANT.option}`); }
  get patientSelect() { return this.main.locator('.ant-select', { hasText: /Pilih Pasien|Dewi|QA-AUTO/ }).filter({ hasNot: this.screen.locator('#schedule_type') }).last(); }
  get paymentSelect() { return this.main.locator('.ant-select:has(#schedule_type)'); }
  get paymentValue() { return this.paymentSelect.locator('.ant-select-selection-item'); }
  get openOptions() { return this.screen.locator(`${ANT.openDropdown}`).last().locator(ANT.option); }
  get bookButton() { return this.main.getByRole('button', { name: 'Buat Janji' }); }

  // ---- dialogs ----
  get confirmDialog() { return this.screen.getByRole('dialog').filter({ hasText: 'Konfirmasi Janji Temu' }); }
  get confirmBookButton() { return this.confirmDialog.getByRole('button', { name: /^Buat Janji untuk/ }); }
  get successDialog() { return this.screen.getByRole('dialog').filter({ hasText: 'Janji temu berhasil' }); }
  get seeAppointmentButton() { return this.successDialog.getByRole('button', { name: 'Lihat Janji Temu' }); }

  // ---- guest ----
  get signInPanelHeading() { return this.main.getByRole('heading', { name: 'Masuk ke Akun Anda' }); }

  async open(slug: string): Promise<this> {
    await Promise.all([this.browser.waitForResponse(API.doctor), this.openUrl(urls.page(`/doctors/${slug}`))]);
    await this.nameHeading.waitFor();
    return this;
  }

  /** Opens the profile and waits until the booking calendar has its schedule (signed in). */
  async openForBooking(slug: string): Promise<this> {
    await Promise.all([this.browser.waitForResponse(/\/schedules\?.*type=calendar/), this.open(slug)]);
    await this.thirtyDaysNote.waitFor();
    return this;
  }

  async chooseDate(iso: string): Promise<this> {
    await Promise.all([this.browser.waitForResponse(new RegExp(`/schedules/slots\\?date=${iso}`)), this.dateCell(iso).click()]);
    return this;
  }

  async openHours(): Promise<this> {
    await this.selectWrapper(this.hourSelect).click();
    await this.screen.locator(ANT.openDropdown).last().waitFor();
    return this;
  }

  async chooseHour(label: string | RegExp): Promise<this> {
    await this.openHours();
    await this.pickFromVirtualList(label);
    return this;
  }

  async choosePatient(name: string): Promise<this> {
    await this.patientSelect.click();
    await this.pickFromVirtualList(name);
    return this;
  }

  async openPatientOptions(): Promise<this> {
    await this.patientSelect.click();
    await this.screen.locator(ANT.openDropdown).last().waitFor();
    return this;
  }

  async openPaymentOptions(): Promise<this> {
    await this.paymentSelect.click();
    await this.screen.locator(ANT.openDropdown).last().waitFor();
    return this;
  }

  async closeDropdown(): Promise<this> {
    await this.screen.keyboard.press('Escape');
    return this;
  }

  async startBooking(): Promise<this> {
    await this.bookButton.click();
    await this.confirmDialog.waitFor();
    return this;
  }

  /** Confirms in «Konfirmasi Janji Temu» and returns the create-appointment API response. */
  async confirmBooking() {
    const [response] = await Promise.all([
      this.browser.waitForResponse((r: any) => r.request().method() === 'POST' && /\/api\/v1\/appointments(\?|$)/.test(r.url()), { timeout: 60_000 }),
      this.confirmBookButton.click(),
    ]);
    return response;
  }
}
