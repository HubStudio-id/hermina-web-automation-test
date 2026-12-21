// «Rumah Sakit Kami»: branch list (/id/branch), branch profile (/id/branch/<slug>), specialties (/id/specialities).
import { BasePage, API } from './base.page';
import { urls } from '../testdata';

export class BranchListPage extends BasePage {
  get main() { return this.screen.locator('main').first(); }
  get searchBox() { return this.main.getByRole('searchbox', { name: 'Cari berdasarkan rumah sakit atau wilayah' }); }
  get contactButtons() { return this.main.getByRole('button', { name: 'Hubungi Rumah Sakit' }); }
  /** A branch card, by its photo (the name text also exists in a hidden schema.org breadcrumb that links to production). */
  branchCard(name: string) { return this.main.getByRole('img', { name, exact: true }); }

  async open(lang: 'id' | 'en' = 'id'): Promise<this> {
    await Promise.all([this.browser.waitForResponse(API.hospitals), this.openUrl(urls.page('/branch', lang))]);
    await this.contactButtons.first().waitFor();
    return this;
  }
}

export class BranchProfilePage extends BasePage {
  get main() { return this.screen.locator('main').first(); }
  get breadcrumb() { return this.main.getByRole('navigation', { name: 'Navigasi halaman' }); }
  get title() { return this.main.getByRole('heading', { level: 1 }); }
  get featuredServicesButton() { return this.main.getByRole('button', { name: 'Lihat Layanan Unggulan' }); }
  get nextPhotoButton() { return this.main.getByRole('button', { name: 'Foto berikutnya' }); }
  get previousPhotoButton() { return this.main.getByRole('button', { name: 'Foto sebelumnya' }); }
  get photoCounter() { return this.main.getByText(/^\d+ \/ \d+$/).first(); }
  get phoneLink() { return this.main.getByRole('link', { name: /^Telepon / }); }
  get whatsappLink() { return this.main.getByRole('link', { name: /^WhatsApp/ }); }
  get directionsLink() { return this.main.getByRole('link', { name: 'Petunjuk arah' }); }
  get instagramLink() { return this.main.getByRole('link', { name: 'Buka Instagram' }); }
  get tiktokLink() { return this.main.getByRole('link', { name: 'Buka TikTok' }); }
  /** The contact bar item labelled «Alamat» (label and value are separate nodes). */
  get addressText() { return this.main.getByText('Alamat', { exact: true }).last().locator('xpath=..'); }
  tab(name: string) { return this.main.getByRole('tab', { name }); }
  tabPanel(name: string) { return this.main.getByRole('tabpanel', { name }); }
  get serviceGroup() { return this.main.getByRole('group', { name: 'Layanan Unggulan' }); }
  serviceChip(name: string) { return this.serviceGroup.getByRole('button', { name }); }
  get seeAllServicesButton() { return this.tabPanel('Layanan Unggulan').getByRole('button', { name: 'Lihat semua' }); }
  get serviceTitle() { return this.tabPanel('Layanan Unggulan').getByRole('heading', { level: 2 }).first(); }
  serviceSection(name: string) { return this.tabPanel('Layanan Unggulan').getByRole('heading', { name, level: 3 }); }
  get doctorSearchBox() { return this.tabPanel('Dokter').getByRole('searchbox'); }
  get doctorSearchButton() { return this.tabPanel('Dokter').getByRole('button', { name: /Cari/ }); }

  async open(slug: string): Promise<this> {
    await Promise.all([this.browser.waitForResponse(new RegExp(`/public/hospitals/${slug}(\\?|$)`)), this.openUrl(urls.page(`/branch/${slug}`))]);
    await this.title.waitFor();
    return this;
  }
}

export class SpecialitiesPage extends BasePage {
  get main() { return this.screen.locator('main').first(); }
  get heading2() { return this.main.getByRole('heading', { name: 'Spesialis Kami' }); }
  speciality(name: string) { return this.main.getByText(new RegExp(`^${name.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}`)).first(); }
  get seeDoctorsButton() { return this.main.getByRole('button', { name: 'Lihat Dokter' }); }
  get doctorsCountHeading() { return this.main.getByRole('heading', { name: /^\d+ Dokter$/ }); }

  async open(): Promise<this> {
    await this.openUrl(urls.page('/specialities'));
    await this.heading2.waitFor();
    return this;
  }
}
