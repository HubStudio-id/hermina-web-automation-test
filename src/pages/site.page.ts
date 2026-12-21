// Parts every page shares: header (logo, search, «Masuk»/«Profil», ID/EN, hamburger menu), footer, and any page by path.
import { BasePage } from './base.page';
import { urls } from '../testdata';

export class SitePage extends BasePage {
  get banner() { return this.screen.getByRole('banner'); }
  get headerSearch() { return this.banner.getByRole('textbox', { name: 'Cari dokter, layanan dan informasi medis' }); }
  get headerSignInButton() { return this.banner.getByRole('button', { name: 'Masuk' }); }
  get headerProfileButton() { return this.banner.getByRole('button', { name: /Profil/ }).or(this.banner.getByRole('link', { name: /Profil/ })).first(); }
  languageRadio(lang: 'ID' | 'EN') { return this.banner.getByRole('radio', { name: lang }); }
  languageLabel(lang: 'ID' | 'EN') { return this.banner.getByText(lang, { exact: true }); }
  get menuButton() { return this.banner.getByRole('button', { name: 'menu' }); }
  get menuDialog() { return this.screen.getByRole('dialog').filter({ has: this.screen.getByRole('button', { name: 'close' }) }).last(); }
  menuEntry(name: string | RegExp) { return this.menuDialog.getByRole('heading', { name, exact: true }); }
  get menuBackHome() { return this.menuDialog.getByRole('button', { name: 'home' }); }
  /** Suggestion panel under the header search (grouped results). */
  /** Header search suggestions: a custom overlay (no ARIA role); its styled-component name «NavbarSearch__Overlay» is the only stable hook. */
  get suggestionPanel() { return this.banner.locator('[class*="NavbarSearch__Overlay"]').or(this.screen.locator('[class*="NavbarSearch__Overlay"]')).first(); }
  get footer() { return this.screen.getByRole('contentinfo'); }
  footerButton(name: string | RegExp) { return this.footer.getByRole('button', { name }); }
  footerLink(name: string | RegExp) { return this.footer.getByRole('link', { name }); }
  get main() { return this.screen.locator('main').first(); }

  async openPath(path: string, lang: 'id' | 'en' = 'id'): Promise<this> {
    await this.openUrl(urls.page(path, lang));
    return this;
  }

  async openMenu(): Promise<this> {
    await this.menuButton.click();
    await this.menuEntry('Layanan').or(this.menuEntry('Perusahaan')).first().waitFor();
    return this;
  }

  /** Opens a group («Layanan») in the open hamburger menu and returns its item headings' texts. */
  async openMenuGroup(group: string): Promise<string[]> {
    await this.menuEntry(group).click();
    const groupHeading = this.menuDialog.getByRole('heading', { name: group, level: 2 });
    await groupHeading.waitFor();
    return this.menuDialog.getByRole('list').last().getByRole('heading').allInnerTexts();
  }

  async typeInHeaderSearch(keyword: string): Promise<this> {
    await this.headerSearch.click();
    await this.headerSearch.pressSequentially(keyword, { delay: 40 });
    return this;
  }

  async switchLanguage(lang: 'ID' | 'EN'): Promise<this> {
    const target = lang === 'EN' ? /\/en(\/|$)/ : /\/id(\/|$)/;
    await Promise.all([this.browser.waitForURL(target), this.languageLabel(lang).click()]);
    return this;
  }
}
