// Suara Pelanggan and Tanya Dokter — REG-SP-02 … 03. (REG-SP-01 «feedback is sent» removed 21 Dec 2026: the
// feedback form's reCAPTCHA refuses any automated browser, QA lead decision.)
import { Given, Then, When } from '@cucumber/cucumber';
import { expect } from '../../support/bdd-expect';
import type { RegressionWorld } from '../../support/world';
import { FeedbackPage, TanyaDokterPage } from '../../pages';
import { data } from '../../testdata';

const fb = (w: RegressionWorld) => new FeedbackPage(w.f);
const tanya = (w: RegressionWorld) => new TanyaDokterPage(w.f);

Given('the guest opens the feedback form', async function (this: RegressionWorld) {
  await fb(this).open();
  this.stash.feedbackPosts = 0;
  this.page.on('request', (r) => { if (r.method() === 'POST' && /feedback/i.test(r.url())) this.stash.feedbackPosts++; });
});
When('the guest clicks {string} with the required fields empty', async function (this: RegressionWorld, name: string) {
  await fb(this).main.getByRole('button', { name }).click();
});
Then('the errors {string}, {string} and {string} show', async function (this: RegressionWorld, a: string, b: string, c: string) {
  await expect(fb(this).fieldErrors).toHaveText([a, b, c]);
});
Then('no feedback request was sent', function (this: RegressionWorld) {
  expect(this.stash.feedbackPosts).toBe(0);
});
Then('{string} has no error', async function (this: RegressionWorld, label: string) {
  const item = fb(this).main.locator('.ant-form-item').filter({ has: this.page.getByRole('textbox', { name: label }) });
  await expect(item.locator('.ant-form-item-explain-error')).toHaveCount(0);
});

// ---- Tanya Dokter ----
Given(/^the (guest|patient) opens Tanya Dokter$/, async function (this: RegressionWorld, _who: string) {
  await tanya(this).open();
});
Then('the disclaimer that the feature does not replace a consultation shows', async function (this: RegressionWorld) {
  await expect(tanya(this).disclaimer).toBeVisible();
});
Then('{string} shows instead of the message field', async function (this: RegressionWorld, text: string) {
  await expect(tanya(this).main.getByRole('button', { name: text })).toBeVisible();
  await expect(tanya(this).messageField).toHaveCount(0);
});
When('the patient sends the Tanya Dokter question', async function (this: RegressionWorld) {
  // The success message is a short-lived toast: start watching before the click, keep its text.
  const toast = tanya(this).notification.waitFor({ timeout: 20_000 }).then(() => tanya(this).notification.innerText(), () => '');
  const response = await tanya(this).send(data.tanyaDokter.question);
  this.stash.tanya = { status: response.status, url: response.url, body: (await response.text().catch(() => '')).slice(0, 300) };
  this.stash.tanyaToast = await toast;
});
Then('the question API accepts it and a success message shows', async function (this: RegressionWorld) {
  expect(this.stash.tanya.status, `question POST ${this.stash.tanya.url}: ${this.stash.tanya.body}`).toBeLessThan(300);
  const body = { message: this.stash.tanya.body.match(/"message":"([^"]*)"/)?.[1] };
  expect(this.stash.tanya.url, 'question goes to /ask-doctors').toMatch(/\/api\/v1\/ask-doctors/);
  expect(this.stash.tanyaToast.trim(), 'success notification after «Kirim»').not.toBe('');
  // Finding (15 Dec 2026): the notification only repeats the API message «OK»; the TC asks for «a success message».
  if (/^(OK\s*)+$/.test(this.stash.tanyaToast.trim())) this.attach(`Note: the success notification only says «${this.stash.tanyaToast.replace(/\s+/g, ' / ')}» (API message «${body.message ?? '?'}»), not a user-facing success text.`, 'text/plain');
  await expect(tanya(this).messageField, 'the form clears after sending').toHaveValue('');
});
