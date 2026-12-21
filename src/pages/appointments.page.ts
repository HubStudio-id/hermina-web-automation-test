// Hermina Pasien Dashboard › Riwayat Kesehatan › «Janji Temu Dokter» (/id/profile/doctors-appointment).
import { BasePage, API } from './base.page';
import { urls } from '../testdata';

export class AppointmentsPage extends BasePage {
  get main() { return this.screen.locator('main').first(); }
  get title() { return this.main.getByRole('heading', { name: 'Janji Temu Dokter', level: 2 }); }
  tab(name: 'Mendatang' | 'Terselesaikan') { return this.main.getByRole('radio', { name }); }
  tabLabel(name: 'Mendatang' | 'Terselesaikan') { return this.main.getByText(name, { exact: true }).first(); }
  get noData() { return this.main.getByText('No data', { exact: true }).last(); } // the empty image's <title> also says «No data»
  get detailButtons() { return this.main.getByRole('button', { name: 'Detail Janji Temu' }); }
  get cancelButtons() { return this.main.getByRole('button', { name: 'Batalkan janji temu' }); }
  get statusBadges() { return this.main.locator('sup'); }
  /** The card of one booking: the block that holds a «Detail Janji Temu» button and the doctor's name. */
  bookingCard(doctor: string, dateLabel?: string | RegExp) {
    let card = this.main.locator('div').filter({ has: this.screen.getByRole('button', { name: 'Detail Janji Temu' }) }).filter({ hasText: doctor });
    if (dateLabel) card = card.filter({ hasText: dateLabel });
    return card.last();
  }
  get detailDialog() { return this.screen.getByRole('dialog').filter({ has: this.screen.getByRole('heading', { name: 'Detail Janji Temu' }) }); }
  get detailCloseButton() { return this.detailDialog.getByRole('button', { name: 'Close' }); }
  get cancelDialog() { return this.screen.getByRole('dialog').filter({ has: this.screen.getByRole('heading', { name: 'Pembatalan Janji Temu' }) }); }
  get cancelReasonField() { return this.screen.getByRole('textbox', { name: /Alasan Pembatalan$/ }); }

  async open(status: 'upcoming' | 'completed' = 'upcoming'): Promise<this> {
    await Promise.all([
      this.browser.waitForResponse(new RegExp(`/api/v1/appointments\\?.*status=${status}`)),
      this.openUrl(urls.page(`/profile/doctors-appointment?status=${status}`)),
    ]);
    await this.title.waitFor();
    return this;
  }

  async switchTo(name: 'Mendatang' | 'Terselesaikan') {
    const status = name === 'Mendatang' ? 'upcoming' : 'completed';
    const [response] = await Promise.all([this.browser.waitForResponse(new RegExp(`/api/v1/appointments\\?.*status=${status}`)), this.tabLabel(name).click()]);
    return response;
  }

  async openFirstDetail(): Promise<this> {
    await Promise.all([this.browser.waitForResponse(/\/api\/v1\/appointments\/[0-9a-f-]{36}/), this.detailButtons.first().click()]);
    await this.detailDialog.waitFor();
    return this;
  }

  /** Cancels a booking from its card: «Batalkan janji temu» → «Batalkan» → reason → «Batalkan Janji Temu». */
  async cancel(card: ReturnType<AppointmentsPage['bookingCard']>, reason: string): Promise<number> {
    await card.getByRole('button', { name: 'Batalkan janji temu' }).click();
    await this.cancelDialog.getByRole('button', { name: 'Batalkan' }).click();
    await this.cancelReasonField.fill(reason);
    const [response] = await Promise.all([
      this.browser.waitForResponse((r: any) => r.request().method() === 'POST' && /\/appointments\/[^/]+\/cancel/.test(r.url())),
      this.screen.getByRole('button', { name: 'Batalkan Janji Temu' }).click(),
    ]);
    return response.status;
  }
}
