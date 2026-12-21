// «Cari Dokter» list (/id/doctors): search, «Filter» dialog, doctor cards.
import { BasePage, API, ANT } from './base.page';
import { urls } from '../testdata';

export class DoctorsPage extends BasePage {
  get main() { return this.screen.locator('main').first(); }
  get searchBox() { return this.main.getByRole('searchbox', { name: 'Nama Dokter, Spesialis, atau Rumah Sakit' }); }
  get searchButton() { return this.main.getByRole('button', { name: 'search Cari' }); }
  get filterButton() { return this.main.getByRole('button', { name: 'Filter' }); }
  /** A doctor card is the block that holds the doctor's photo (img alt = name). */
  get cards() { return this.main.locator('img[alt]:not([alt=""])').filter({ hasNot: this.screen.locator('[alt="search"]') }); }
  card(name: string) { return this.main.getByText(name, { exact: false }).first(); }
  get cardTexts() { return this.main.locator('.ant-card, [class*="card" i]'); }
  get filterDialog() { return this.screen.getByRole('dialog', { name: 'Filter' }); }
  filterSelect(name: 'Pilih Cabang' | 'Pilih Spesialis' | 'Pilih Sub Spesialis' | 'Jadwal' | 'Jenis Kelamin') { return this.filterDialog.getByRole('combobox', { name }); }
  get applyFilterButton() { return this.filterDialog.getByRole('button', { name: 'Terapkan Filter' }); }

  async open(): Promise<this> {
    await Promise.all([this.browser.waitForResponse(API.doctors), this.openUrl(urls.page('/doctors'))]);
    await this.searchBox.waitFor();
    return this;
  }

  /** Types a keyword, clicks «Cari» and waits for the doctor list API with that keyword. */
  async search(keyword: string) {
    await this.searchBox.fill(keyword);
    const [response] = await Promise.all([this.browser.waitForResponse(API.doctors), this.searchButton.click()]);
    return response;
  }

  async openFilter(): Promise<this> {
    await this.filterButton.click();
    await this.filterDialog.waitFor();
    return this;
  }

  async chooseInFilter(select: Parameters<DoctorsPage['filterSelect']>[0], option: string): Promise<this> {
    await this.selectWrapper(this.filterSelect(select)).click();
    await this.screen.locator(ANT.openDropdown).last().waitFor();
    await this.screen.keyboard.type(option.slice(0, 6)).catch(() => undefined);
    await this.pickFromVirtualList(option);
    return this;
  }

  async applyFilter() {
    const [response] = await Promise.all([this.browser.waitForResponse(API.doctors), this.applyFilterButton.click()]);
    return response;
  }
}
