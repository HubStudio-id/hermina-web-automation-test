// «Fasilitas Unggulan» (/id/featured-services) and a facility detail (/id/featured-services/<slug>).
import { BasePage } from './base.page';
import { urls } from '../testdata';

export class FeaturedServicesPage extends BasePage {
  get main() { return this.screen.locator('main').first(); }
  get title() { return this.main.getByRole('heading', { name: 'Fasilitas Unggulan RS Hermina', level: 1 }); }
  get totalText() { return this.main.getByText(/^\d+ fasilitas unggulan$/); }
  get introParagraph() { return this.main.getByText(/fasilitas unggulan di jaringan RS Hermina/); }
  get heroCounter() { return this.main.getByText(/^\d+ \/ \d+$/).first(); }
  get nextPhotoButton() { return this.main.getByRole('button', { name: 'Foto berikutnya' }); }
  get thumbnails() { return this.main.getByRole('button', { name: /^Foto \d+$/ }); }
  get fieldGroup() { return this.main.getByRole('group', { name: 'Bidang layanan' }); }
  /** Chip «<field> <count>», e.g. «Ortopedi & Olahraga 3». */
  fieldChip(field: string) { return this.fieldGroup.getByRole('button', { name: new RegExp(`^${field.replace(/[&]/g, '\\&')} \\d+$`) }); }
  get cards() { return this.main.getByRole('link').filter({ has: this.screen.getByRole('heading', { level: 3 }) }); }
  card(name: string) { return this.cards.filter({ has: this.screen.getByRole('heading', { name, level: 3 }) }); }

  async open(): Promise<this> {
    await Promise.all([this.browser.waitForResponse(/\/public\/special-services(\?|$)/), this.openUrl(urls.page('/featured-services'))]);
    await this.title.waitFor();
    return this;
  }
}

export class FeaturedServiceDetailPage extends BasePage {
  get main() { return this.screen.locator('main').first(); }
  get title() { return this.main.getByRole('heading', { level: 1 }).first(); }
  sectionHeading(name: RegExp) { return this.main.getByRole('heading', { name }); }
  get hospitalLinks() { return this.main.getByRole('link', { name: /Hermina/ }); }
  get doctorLinks() { return this.main.locator('a[href*="/doctors/"]'); }
}
