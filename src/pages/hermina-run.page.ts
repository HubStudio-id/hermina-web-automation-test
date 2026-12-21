// «Hermina Run» landing (/id/herminarun) and registration (/id/herminarun/<slug>/registration).
import { BasePage, ANT } from './base.page';
import { urls } from '../testdata';

export class HerminaRunPage extends BasePage {
  get main() { return this.screen.locator('main').first(); }
  get title() { return this.main.getByRole('heading', { name: /^Hermina Run \d{4}$/, level: 1 }); }
  get registerLink() { return this.main.getByRole('link', { name: 'Daftar Run Sekarang' }).first(); }
  get eventDetailLink() { return this.main.getByRole('link', { name: 'Lihat Detail Event' }); }
  get historyButton() { return this.main.getByRole('button', { name: 'Riwayat' }); }
  get eventFacts() { return this.main.getByText(/WIB/).first(); }
  // registration
  get registrationHeading() { return this.main.getByRole('heading', { name: /^Pendaftaran Peserta Hermina Run/ }); }
  get emailField() { return this.main.getByRole('textbox', { name: /Email$/ }).first(); }
  get categorySelect() { return this.main.getByRole('combobox', { name: /Kategori Peserta$/ }); }
  get continueButton() { return this.main.getByRole('button', { name: 'Lanjutkan' }); }
  get openOptions() { return this.screen.locator(ANT.openDropdown).last().locator(ANT.option); }

  async open(): Promise<this> {
    await Promise.all([this.browser.waitForResponse(/\/public\/hermina\/runs\/active/), this.openUrl(urls.page('/herminarun'))]);
    await this.title.waitFor();
    return this;
  }

  async startRegistration(): Promise<this> {
    await Promise.all([this.browser.waitForURL(/\/registration/), this.registerLink.click()]);
    await this.registrationHeading.waitFor();
    return this;
  }

  async chooseCategory(name: string): Promise<this> {
    await this.selectWrapper(this.categorySelect).click();
    await this.pickFromVirtualList(name);
    return this;
  }
}
