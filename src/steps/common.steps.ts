// Steps that are not tied to one area: opening pages as guest/patient, URLs, generic notes.
import { Given, Then, When } from '@cucumber/cucumber';
import { expect } from '../support/bdd-expect';
import type { RegressionWorld } from '../support/world';
import { SitePage } from '../pages';
import { urls } from '../testdata';
import { escapeRegExp } from '../support/step-helpers';

Given('the guest opens the home page', async function (this: RegressionWorld) {
  await Promise.all([this.f.browser.waitForResponse(/\/public\/doctors\/random/), new SitePage(this.f).openPath('')]);
});

Then('the URL is {string}', async function (this: RegressionWorld, path: string) {
  await expect(this.page).toHaveURL(new RegExp(`${escapeRegExp(path)}(\\?|#|$)`));
});

Then('the page {string} opens without an error', async function (this: RegressionWorld, path: string) {
  await expect(this.page).toHaveURL(new RegExp(`/id${escapeRegExp(path)}(\\?|#|$)`));
  await expect(this.page.getByRole('heading', { name: 'Page Not Available' })).toHaveCount(0);
  await expect(this.page.locator('main').first()).not.toBeEmpty();
});

When('the patient reloads the page', async function (this: RegressionWorld) {
  await this.page.reload({ waitUntil: 'domcontentloaded' });
});

export const site = (world: RegressionWorld) => new SitePage(world.f);
export const webUrl = (path: string) => urls.page(path);
