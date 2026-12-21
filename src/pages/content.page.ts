// Konten Kesehatan and Informasi lists: articles, diseases A–Z, news & events, contact numbers, careers.
import { BasePage, API, ANT } from './base.page';
import { urls } from '../testdata';

export class ArticlesPage extends BasePage {
  get main() { return this.screen.locator('main').first(); }
  get title() { return this.main.getByRole('heading', { name: 'Artikel Kesehatan', level: 2 }); }
  get searchBox() { return this.main.getByRole('searchbox', { name: 'Cari Artikel Kesehatan' }); }
  get searchButton() { return this.main.getByRole('button', { name: 'search Cari' }); }
  category(name: string) { return this.main.getByRole('radio', { name }); }
  categoryLabel(name: string) { return this.main.getByText(name, { exact: true }).first(); }
  get articleTitles() { return this.main.getByRole('heading', { level: 4 }); }
  get dates() { return this.main.locator('strong').filter({ hasText: /^\d{2} \w{3} \d{4}$/ }); }
  get readCounts() { return this.main.getByText(/^Dibaca \d+x$/); }

  async open(): Promise<this> {
    await Promise.all([this.browser.waitForResponse(API.articles), this.openUrl(urls.page('/articles'))]);
    await this.articleTitles.first().waitFor();
    return this;
  }

  async search(keyword: string) {
    await this.searchBox.fill(keyword);
    const [response] = await Promise.all([this.browser.waitForResponse(API.articles), this.searchButton.click()]);
    return response;
  }

  async chooseCategory(name: string) {
    const [response] = await Promise.all([this.browser.waitForResponse(API.articles), this.categoryLabel(name).click()]);
    return response;
  }
}

export class DiseasesPage extends BasePage {
  get main() { return this.screen.locator('main').first(); }
  get alphabetHeading() { return this.main.getByRole('heading', { name: 'Cari berdasarkan abjad' }); }
  letter(l: string) { return this.main.getByText(l, { exact: true }).first(); }
  disease(name: string) { return this.main.getByText(name, { exact: true }).first(); }
  get diseaseLinks() { return this.main.locator('a[href*="/diseases/"]'); }

  async open(): Promise<this> {
    await this.openUrl(urls.page('/diseases'));
    await this.alphabetHeading.waitFor();
    return this;
  }

  async chooseLetter(l: string) {
    const [response] = await Promise.all([this.browser.waitForResponse(new RegExp(`/public/health-dictionaries\\?.*sort_by=${l}`)), this.letter(l).click()]);
    return response;
  }
}

export class NewsPage extends BasePage {
  get main() { return this.screen.locator('main').first(); }
  get carouselTitle() { return this.main.getByRole('heading', { level: 2 }).first(); }
  get carouselNext() { return this.main.getByRole('button', { name: 'Next slide' }); }
  get carouselTypeLabel() { return this.main.locator('sup').first(); }
  scope(name: 'Rumah Sakit' | 'Perusahaan') { return this.main.getByText(name, { exact: true }).first(); }
  get searchBox() { return this.main.getByRole('searchbox', { name: 'Cari Berita' }); }
  get searchButton() { return this.main.getByRole('button', { name: 'search' }); }
  get yearFilter() { return this.main.getByRole('complementary'); }
  get items() { return this.main.getByRole('main').locator('a'); }
  get itemTexts() { return this.main.getByRole('main').getByText(/\d{2} \w{3} \d{4}$/); }

  async open(): Promise<this> {
    await Promise.all([this.browser.waitForResponse(/\/public\/news-and-events(\?|$)/), this.openUrl(urls.page('/news-and-events'))]);
    await this.carouselTitle.waitFor();
    return this;
  }

  /** `request` narrows the wait (a late scope request must not be taken for the search: run 15 Dec 2026 INF-01). */
  async waitForList(action: () => Promise<unknown>, request: RegExp = /\/public\/news-and-events(\?|$)/) {
    const [response] = await Promise.all([this.browser.waitForResponse(request), action()]);
    return response;
  }
}

export class ContactNumbersPage extends BasePage {
  get main() { return this.screen.locator('main').first(); }
  get title() { return this.main.getByRole('heading', { name: 'Nomor Hubungan' }); }
  get searchBox() { return this.main.getByRole('searchbox', { name: 'Cari Rumah Sakit' }); }
  get searchButton() { return this.main.getByRole('button', { name: 'search Cari' }); }
  columnHeader(name: 'Rumah Sakit' | 'Kontak') { return this.main.locator('strong', { hasText: new RegExp(`^${name}$`) }); }
  row(hospital: string) { return this.main.getByText(new RegExp(`${hospital}\\b`)).first(); }

  async open(): Promise<this> {
    await Promise.all([this.browser.waitForResponse(API.hospitals), this.openUrl(urls.page('/contact-numbers'))]);
    await this.title.waitFor();
    return this;
  }
}

export class CareersPage extends BasePage {
  get main() { return this.screen.locator('main').first(); }
  get title() { return this.main.getByRole('heading', { name: 'Kami Sedang Merekrut!!' }); }
  track(name: 'Non Medical' | 'Medical') { return this.main.getByText(name, { exact: true }).first(); }
  trackRadio(name: 'Non Medical' | 'Medical') { return this.main.getByRole('radio', { name }); }
  get searchBox() { return this.main.getByRole('searchbox', { name: 'Cari' }); }
  get searchButton() { return this.main.getByRole('button', { name: 'search Cari' }); }
  categoryChip(name: string) { return this.main.getByText(name, { exact: true }).first(); }
  get jobTitles() { return this.main.getByRole('heading', { level: 4 }); }
  jobCard(title: string) { return this.main.getByRole('heading', { name: title, level: 4 }).first(); }
  get educationSelect() { return this.main.locator('.ant-select', { hasText: 'Tingkat Pendidikan' }); }
  get experienceSelect() { return this.main.locator('.ant-select', { hasText: 'Pengalaman Kerja' }); }
  get openOptions() { return this.screen.locator(ANT.openDropdown).last().locator(ANT.option); }

  async open(): Promise<this> {
    await this.openUrl(urls.page('/careers'));
    await this.title.waitFor();
    await this.jobTitles.first().waitFor();
    return this;
  }
}
