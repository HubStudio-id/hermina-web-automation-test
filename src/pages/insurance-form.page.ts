// «Tambah Jaminan» dialog on a profile detail: BPJS note, provider, member number/name, two card photos, terms.
import { BasePage } from './base.page';

export type NewInsurance = { provider: string; memberNo: string; memberName: string };
type Photo = { name: string; mimeType: string; buffer: Buffer };

export class InsuranceFormPage extends BasePage {
  get dialog() { return this.screen.getByRole('dialog', { name: 'Tambah Jaminan' }); }
  get bpjsNote() { return this.dialog.getByText(/hanya dapat dilakukan melalui/); }
  get mobileJknLink() { return this.dialog.getByRole('link', { name: 'Mobile JKN' }); }
  get providerSelect() { return this.dialog.getByRole('combobox'); }
  get memberNoField() { return this.dialog.getByRole('textbox', { name: /Nomor Kepesertaan$/ }); }
  get memberNameField() { return this.dialog.getByRole('textbox', { name: /Nama Kepesertaan$/ }); }
  get photoInputs() { return this.dialog.locator('input[type=file]'); }
  get termsCheckbox() { return this.dialog.getByRole('checkbox'); }
  get saveButton() { return this.dialog.getByRole('button', { name: 'Simpan' }); }

  async chooseProvider(name: string): Promise<this> {
    await this.providerSelect.click();
    await this.pickFromVirtualList(name);
    return this;
  }

  async fill(ins: NewInsurance, front: Photo, back: Photo, { acceptTerms = true } = {}): Promise<this> {
    await this.chooseProvider(ins.provider);
    await this.memberNoField.fill(ins.memberNo);
    await this.memberNameField.fill(ins.memberName);
    await this.photoInputs.nth(0).setInputFiles(front);
    await this.photoInputs.nth(1).setInputFiles(back);
    if (acceptTerms) await this.termsCheckbox.check();
    return this;
  }

  /** Clicks «Simpan» and returns the create-insurance API status. */
  async save(): Promise<number> {
    const [response] = await Promise.all([
      this.browser.waitForResponse((r: any) => r.request().method() === 'POST' && /\/profiles\/\d+\/insurances/.test(r.url()), { timeout: 60_000 }),
      this.saveButton.click(),
    ]);
    return response.status;
  }
}
