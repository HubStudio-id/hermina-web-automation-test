// «Suara Pelanggan» (/id/feedback) and «Tanya Dokter Hermina» (/id/tanya-hermina).
import { BasePage, API, ANT } from './base.page';
import { urls } from '../testdata';

export type Feedback = { name: string; visitDate: string; patientType: 'JKN' | 'Non JKN'; hospital: string; services: string[]; story: string };

export class FeedbackPage extends BasePage {
  get main() { return this.screen.locator('main').first(); }
  get title() { return this.main.getByRole('heading', { name: 'Ceritakan Pengalaman Anda' }); }
  get nameField() { return this.main.getByRole('textbox', { name: 'Nama (Opsional)' }); }
  get visitDateField() { return this.main.getByRole('textbox', { name: 'Tanggal Kunjungan' }); }
  patientType(type: 'JKN' | 'Non JKN') { return this.main.getByRole('radio', { name: type === 'JKN' ? 'JKN BPJS Kesehatan' : 'Non JKN Pribadi / Asuransi' }); }
  get hospitalSelect() { return this.main.getByRole('combobox', { name: /Rumah Sakit yang dikunjungi$/ }); }
  service(name: string) { return this.main.getByRole('button', { name }); }
  get storyField() { return this.main.getByRole('textbox', { name: /Ceritakan Pengalaman Anda selama kunjungan$/ }); }
  get submitButton() { return this.main.getByRole('button', { name: 'Kirim' }); }
  get fieldErrors() { return this.main.locator('.ant-form-item-explain-error'); }
  fieldError(text: string) { return this.main.locator('.ant-form-item-explain-error', { hasText: text }); }
  get sendingToast() { return this.screen.getByText('Mengirim masukan Anda...'); }

  async open(): Promise<this> {
    await Promise.all([this.browser.waitForResponse(API.hospitals), this.openUrl(urls.page('/feedback'))]);
    await this.title.waitFor();
    await this.waitForRecaptcha();
    return this;
  }

  async fill(f: Feedback): Promise<this> {
    await this.nameField.fill(f.name);
    await this.visitDateField.click();
    await this.visitDateField.fill(f.visitDate);
    await this.visitDateField.press('Enter');
    await this.patientType(f.patientType).check({ force: true });
    await this.selectWrapper(this.hospitalSelect).click();
    await this.hospitalSelect.pressSequentially(f.hospital.replace(/^Hermina /, ''));
    await this.screen.locator(ANT.openDropdown).last().locator(ANT.option).filter({ hasText: new RegExp(`^${f.hospital}$`) }).first().click();
    for (const s of f.services) await this.service(s).click();
    await this.storyField.fill(f.story);
    return this;
  }

  /** Clicks «Kirim»; returns the feedback POST status and the start of its body (waits for the request the form sends). */
  async submit(): Promise<{ status: number; body: string }> {
    const [response] = await Promise.all([
      this.browser.waitForResponse((r: any) => r.request().method() === 'POST' && /feedback/i.test(r.url()), { timeout: 60_000 }),
      this.submitButton.click(),
    ]);
    return { status: response.status, body: (await response.text().catch(() => '')).slice(0, 300) };
  }
}

export class TanyaDokterPage extends BasePage {
  get main() { return this.screen.locator('main').first(); }
  get title() { return this.main.getByRole('heading', { name: 'Tanya Dokter Terpercaya RS Hermina' }); }
  get messageField() { return this.main.getByRole('textbox', { name: 'Pesan' }); }
  get sendButton() { return this.main.getByRole('button', { name: 'Kirim' }); }
  get signInFirstButton() { return this.main.getByRole('button', { name: 'Silahkan masuk terlebih dahulu untuk melanjutkan' }); }
  get disclaimer() { return this.main.getByText(/tidak dapat menggantikan konsultasi langsung dengan dokter/); }

  async open(): Promise<this> {
    await this.openUrl(urls.page('/tanya-hermina'));
    await this.title.waitFor();
    return this;
  }

  async send(question: string) {
    await this.waitForRecaptcha();
    await this.messageField.fill(question);
    const [response] = await Promise.all([
      this.browser.waitForResponse((r: any) => r.request().method() === 'POST' && /\/api\//.test(r.url()) && !/stats|rum/.test(r.url()), { timeout: 60_000 }),
      this.sendButton.click(),
    ]);
    return response;
  }
}
