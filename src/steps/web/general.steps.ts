// Beranda, Header (menu, bahasa, pencarian), Footer and not-found pages — REG-GEN-01 … 07. The SEO area was dropped on 21 Dec 2026 (sitemap check taken out, not-found pages moved here).
import { Given, Then, When } from '@cucumber/cucumber';
import { expect } from '../../support/bdd-expect';
import type { RegressionWorld } from '../../support/world';
import { SitePage, BranchListPage, DoctorsPage, API } from '../../pages';
import { data, urls } from '../../testdata';
import { escapeRegExp } from '../../support/step-helpers';
import { checkedData, evidence, track } from '../../support/evidence';

const site = (w: RegressionWorld) => new SitePage(w.f);
const ENTITY = /&(nbsp|amp|mdash|ndash|quot|lt|gt|#\d+);/;

// ---- REG-GEN-01 ----
Then('the hero heading {string} shows with its three shortcuts', async function (this: RegressionWorld, heading: string) {
  const main = site(this).main;
  await expect(main.getByRole('heading', { name: heading, level: 1 })).toBeVisible();
  for (const b of data.home.heroButtons) await expect(main.getByRole('button', { name: b }).first()).toBeVisible();
});
Then('the doctor section lists at least one doctor card with {string}', async function (this: RegressionWorld, button: string) {
  const main = site(this).main;
  await expect(main.getByRole('heading', { name: data.home.doctorSection, level: 2 })).toBeVisible();
  await expect(main.getByRole('button', { name: new RegExp(`^${button}`) })).toBeVisible();
  const doctorImages = main.getByRole('img', { name: /^(dr\.|Dr\.|drg\.)/ });
  await expect(doctorImages.first(), 'doctor cards from /public/doctors/random').toBeVisible();
});
Then('the footer shows PT Medika Loka Manajemen, the call center and the Halo Hermina download links', async function (this: RegressionWorld) {
  const s = site(this);
  await expect(s.footer.getByRole('heading', { name: data.home.footerCompany })).toBeVisible();
  await expect(s.footerButton(data.home.callCenter)).toBeVisible();
  await expect(s.footerLink('google-play-image')).toHaveAttribute('href', /play\.google\.com\/store\/apps\/details\?id=com\.megahmuliamandiritama\.bluespider\.hermina/);
  await expect(s.footerLink('app-store-image')).toHaveAttribute('href', /apps\.apple\.com\/.*halo-hermina/);
});

// ---- REG-GEN-02 ----
When('the guest opens the hamburger menu group {string}', async function (this: RegressionWorld, group: string) {
  await site(this).openMenu();
  this.stash.menuItems = await site(this).openMenuGroup(group);
});
Then('the group lists every item the TC names for {string}', function (this: RegressionWorld, group: string) {
  // The TC names items in short form («Artikel», «Video»); the menu writes «Artikel Kesehatan», «Video Kesehatan».
  const items: string[] = this.stash.menuItems;
  const expected: string[] = data.menu[group];
  expect(items.length, `items under «${group}»: ${items.join(', ')}`).toBe(expected.length);
  expected.forEach((name, i) => expect(items[i], `item ${i + 1} under «${group}»`).toMatch(new RegExp(`^${escapeRegExp(name)}`)));
});
When('the guest clicks the menu item {string}', async function (this: RegressionWorld, item: string) {
  await site(this).menuEntry(new RegExp(`^${escapeRegExp(item)}`)).first().click(); // TC short form («Artikel» → «Artikel Kesehatan»)
  await this.page.waitForLoadState('domcontentloaded');
});

// ---- REG-GEN-03 ----
Given('the guest opens the branch list in Indonesian', async function (this: RegressionWorld) {
  await new BranchListPage(this.f).open('id');
});
When('the guest switches the language to {string}', async function (this: RegressionWorld, lang: 'ID' | 'EN') {
  await site(this).switchLanguage(lang);
});
Then('the URL is {string} and the page shows {string}', async function (this: RegressionWorld, path: string, heading: string) {
  await expect(this.page).toHaveURL(new RegExp(`${escapeRegExp(path)}(\\?|$)`));
  await expect(this.page.getByText(heading, { exact: true }).first()).toBeVisible();
});
Then('the language {string} is selected', async function (this: RegressionWorld, lang: 'ID' | 'EN') {
  await expect(site(this).languageRadio(lang)).toBeChecked();
});

// ---- REG-GEN-04 ----
When('the guest types the suggestion keyword in the header search', async function (this: RegressionWorld) {
  await site(this).typeInHeaderSearch(data.headerSearch.suggestKeyword);
});
Then('a suggestion panel shows the group {string} with {string}', async function (this: RegressionWorld, group: string, item: string) {
  const panel = site(this).suggestionPanel;
  await expect(panel, 'a suggestion dropdown opens under the header search while typing').toBeVisible({ timeout: 15_000 });
  await expect(panel.getByText(new RegExp(`^${escapeRegExp(group)}$`, 'i'))).toBeVisible(); // group titles are upper-cased by CSS
  await expect(panel.getByText(item, { exact: false }).first()).toBeVisible();
});
Then('the suggestion panel also shows the groups {string} and {string}', async function (this: RegressionWorld, a: string, b: string) {
  const panel = site(this).suggestionPanel;
  await expect(panel.getByText(new RegExp(`^${escapeRegExp(a)}$`, 'i')).first()).toBeVisible();
  await expect(panel.getByText(new RegExp(`^${escapeRegExp(b)}$`, 'i')).first()).toBeVisible();
});

// ---- REG-GEN-05 ----
When('the guest searches {string} from the header and presses Enter', async function (this: RegressionWorld, keyword: string) {
  await site(this).typeInHeaderSearch(keyword);
  await Promise.all([this.page.waitForURL(/\/search\?/), site(this).headerSearch.press('Enter')]);
});
Then('{string} shows dr. Asrul Muhadi under {string}', async function (this: RegressionWorld, heading: string, group: string) {
  const main = site(this).main;
  await expect(main.getByRole('heading', { name: heading })).toBeVisible();
  await expect(main.getByRole('heading', { name: group, level: 4 })).toBeVisible();
  await expect(main.getByText(data.doctor.name, { exact: false }).first()).toBeVisible();
});
When('the guest opens the results tab {string}', async function (this: RegressionWorld, tab: string) {
  await site(this).main.getByRole('button', { name: tab }).click();
});
Then('only the {string} group is shown', async function (this: RegressionWorld, group: string) {
  const main = site(this).main;
  await expect(main.getByText(data.doctor.name, { exact: false }).first()).toBeVisible();
  await expect(main.getByRole('heading', { level: 4 })).toHaveText([group]);
});
When('the guest clicks {string}', async function (this: RegressionWorld, name: string) {
  await this.page.getByRole('button', { name }).or(this.page.getByRole('link', { name })).first().click();
});
Then('the keyword and the results are cleared', async function (this: RegressionWorld) {
  const main = site(this).main;
  await expect(main.getByRole('textbox', { name: 'Cari dokter, layanan dan informasi medis' })).toHaveValue('');
  await expect(main.getByText(data.doctor.name, { exact: false })).toHaveCount(0);
});
Then('no result text shows a raw HTML entity', async function (this: RegressionWorld) {
  // HW-008 finding (15 Dec 2026): news descriptions show «&nbsp;». Checked on a fresh search with every group shown.
  await site(this).openPath('');
  await site(this).typeInHeaderSearch(data.headerSearch.suggestKeyword);
  await Promise.all([this.page.waitForURL(/\/search\?q=/), site(this).headerSearch.press('Enter')]);
  const main = site(this).main;
  await expect(main.getByRole('heading', { level: 4 }).first()).toBeVisible();
  const text = await main.innerText();
  const found = text.match(ENTITY)?.[0] ?? null;
  // Box the text that shows the entity (not the whole page), so the shot points at the finding.
  if (found) track(main.getByText(found, { exact: false }));
  else track(main.getByRole('heading', { level: 4 }));
  expect(found, 'raw HTML entity in the search results').toBeNull();
});

// ---- REG-GEN-06 ----
Given('the guest opens the doctor list', async function (this: RegressionWorld) {
  await new DoctorsPage(this.f).open();
});
Then('every footer shortcut opens its page', async function (this: RegressionWorld) {
  const targets: Record<string, RegExp> = {
    'Cari Dokter': /\/id\/doctors/, 'Jelajahi Karir': /\/id\/careers/, 'Hubungan Investor': /ir\.herminahospitals\.com|investor/i,
    'Suara Pelanggan': /\/id\/feedback/, 'Whistleblower (Laporkan Pelanggaran)': /whistle|wbs|pelanggaran/i,
  };
  const failures: string[] = [];
  for (const name of data.footer.buttons) {
    await this.f.app.open(urls.page('/articles')); // a start page none of the shortcuts point to
    const button = site(this).footerButton(new RegExp(`${escapeRegExp(name)}$`));
    await button.waitFor();
    let opened = this.page;
    for (let attempt = 0; attempt < 3; attempt++) {
      const popup = this.context.waitForEvent('page', { timeout: 5_000 }).catch(() => null);
      await button.click().catch(() => undefined);
      const p = await popup;
      if (p) { opened = p; break; }
      if (!/\/id\/articles(\?|$)/.test(this.page.url())) break;
    }
    await opened.waitForLoadState('domcontentloaded').catch(() => undefined);
    const ok = await opened.waitForURL(targets[name], { timeout: 15_000 }).then(() => true, () => { failures.push(`${name} → ${opened.url()}`); return false; });
    await evidence(this, { page: opened, verdict: ok ? 'PASS' : 'FAIL', label: `«${name}» → ${opened.url()}`, highlight: [] });
    if (opened !== this.page) await opened.close();
  }
  expect(failures, 'footer shortcuts that did not open their page').toEqual([]);
});
Then('every social link and store badge opens in a new tab on its platform', async function (this: RegressionWorld) {
  const hosts: Record<string, RegExp> = {
    'Facebook RS Hermina': /facebook\.com/, 'TikTok Hermina Hospitals': /tiktok\.com/, 'YouTube Hermina Hospitals': /youtube\.com/,
    'Instagram Hermina Hospitals': /instagram\.com/, 'google-play-image': /play\.google\.com/, 'app-store-image': /apps\.apple\.com/,
  };
  for (const [name, host] of Object.entries(hosts)) {
    const link = site(this).footerLink(name);
    await expect(link, `${name} href`).toHaveAttribute('href', host);
    await expect(link, `${name} opens in a new tab`).toHaveAttribute('target', '_blank');
  }
});
Then('the footer shows {string} and {string}', async function (this: RegressionWorld, a: string, b: string) {
  await expect(site(this).footerButton(new RegExp(`${escapeRegExp(a)}$`))).toBeVisible();
  await expect(site(this).footerButton(new RegExp(`${escapeRegExp(b)}$`))).toBeVisible();
});

// ---- REG-GEN-07 (was REG-SEO-01): not-found pages ----
When('the guest opens the unknown branch URL', async function (this: RegressionWorld) {
  const response = await this.page.goto(urls.page(data.notFound.branchPath), { waitUntil: 'domcontentloaded' });
  this.stash.status = response?.status();
});
Then('the response is 404 and {string} shows with a {string} button', async function (this: RegressionWorld, heading: string, button: string) {
  expect(this.stash.status).toBe(404);
  await expect(this.page.getByText(heading, { exact: true }).first()).toBeVisible();
  await expect(this.page.getByRole('button', { name: button }).or(this.page.getByRole('link', { name: button })).first()).toBeVisible();
});
When('the guest opens the unknown doctor URL', async function (this: RegressionWorld) {
  const [api, response] = await Promise.all([
    this.f.browser.waitForResponse(API.doctor),
    this.page.goto(urls.page(data.notFound.doctorPath), { waitUntil: 'domcontentloaded' }),
  ]);
  this.stash.api = api;
  this.stash.status = response?.status();
});
Then('the doctor API answers 404 for that slug', async function (this: RegressionWorld) {
  expect(this.stash.api.url).toContain(data.notFound.doctorPath.split('/').pop());
  checkedData([`GET ${new URL(this.stash.api.url).pathname} → ${this.stash.api.status} (expected 404)`, `Page HTTP status: ${this.stash.status}`]);
  expect(this.stash.api.status).toBe(404);
});
Then('the page status and content are noted', async function (this: RegressionWorld) {
  const main = await this.page.locator('main').first().innerText().catch(() => '');
  checkedData([`Unknown doctor URL: HTTP ${this.stash.status} (open PO question HW-109: 404 or a not-found page expected)`, `Page text: «${main.replace(/\s+/g, ' ').slice(0, 120)}»`]);
  // Open question on HW-109 («Perlu verifikasi»): expected 404 or a not-found page; today 200 with an empty profile.
  this.attach(`Note (open PO question on HW-109): unknown doctor URL answered HTTP ${this.stash.status}; page text starts: «${main.replace(/\s+/g, ' ').slice(0, 160)}»`, 'text/plain');
});

