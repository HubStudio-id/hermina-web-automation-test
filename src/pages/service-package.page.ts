// «Pesan Layanan» › «Kemitraan» (/id/service-package), partner page, package page with «Cek Kecocokan Data».
import { BasePage, API, ANT } from './base.page';
import { urls } from '../testdata';

export class ServicePackagePage extends BasePage {
  get main() { return this.screen.locator('main').first(); }
  get title() { return this.main.getByRole('heading', { name: 'Pesan Layanan RS Hermina' }); }
  get searchBox() { return this.main.getByRole('searchbox', { name: 'Cari Layanan Kemitraan' }); }
  get searchButton() { return this.main.getByRole('button', { name: 'search Cari' }); }
  partner(name: string) { return this.main.getByText(name, { exact: true }).first(); }
  get pagination() { return this.main.getByRole('list').filter({ has: this.screen.getByRole('listitem', { name: 'Next Page' }) }); }
  // partner page
  get backToPartnersLink() { return this.main.getByRole('link', { name: /Kembali ke Daftar Mitra/ }); }
  get partnerHeading() { return this.main.getByRole('heading', { level: 3 }).first(); }
  packageCard(name: string) { return this.main.getByRole('heading', { name, level: 5 }); }
  get packageCards() { return this.main.getByRole('heading', { level: 5 }); }
  // package page
  get packageHeading() { return this.main.getByRole('heading', { level: 2 }).first(); }
  get patientSelect() { return this.main.locator('.ant-select').first(); }
  get employeeIdField() { return this.main.getByRole('textbox', { name: 'Masukkan Nomor Identitas Karyawan' }); }
  get checkMatchButton() { return this.main.getByRole('button', { name: 'Cek Kecocokan Data' }); }
  get notFoundDialog() { return this.screen.getByRole('dialog').filter({ has: this.screen.getByRole('heading', { name: 'Data Tidak Ditemukan' }) }); }

  async open(): Promise<this> {
    await Promise.all([this.browser.waitForResponse(API.companies), this.openUrl(urls.page('/service-package'))]);
    await this.title.waitFor();
    return this;
  }

  async search(keyword: string) {
    await this.searchBox.fill(keyword);
    const [response] = await Promise.all([this.browser.waitForResponse(API.companies), this.searchButton.click()]);
    return response;
  }

  async openPackage(partnerSlug: string, packageSlug: string): Promise<this> {
    await this.openUrl(urls.page(`/service-package/${partnerSlug}/partnership/${packageSlug}`));
    await this.checkMatchButton.waitFor();
    return this;
  }

  async choosePatient(name: string): Promise<this> {
    await this.patientSelect.click();
    await this.pickFromVirtualList(name);
    return this;
  }

  async checkMatch() {
    const [response] = await Promise.all([this.browser.waitForResponse(API.enrollmentVerify), this.checkMatchButton.click()]);
    return response;
  }
}
