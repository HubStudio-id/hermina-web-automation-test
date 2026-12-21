// «Buat Akun» (/id/register).
import { BasePage, API } from './base.page';
import { urls } from '../testdata';

export type NewAccount = { firstName: string; lastName: string; email: string; password: string };

export const REGISTER_FIELDS = ['Nama Depan', 'Nama Belakang', 'Email', 'Password', 'Konfirmasi Password'] as const;

export class RegisterPage extends BasePage {
  get pageHeading() { return this.heading('Buat Akun'); }
  field(label: (typeof REGISTER_FIELDS)[number]) { return this.screen.getByLabel(label); }
  get submitButton() { return this.button('Buat Akun'); }
  /** «<field> tidak boleh kosong!» under a field. */
  emptyError(label: string) { return this.text(`${label} tidak boleh kosong!`); }
  get successDialog() { return this.screen.getByRole('dialog').filter({ hasText: 'Daftar Akun Berhasil' }); }

  async open(): Promise<this> {
    await this.openUrl(urls.page('/register'));
    await this.pageHeading.waitFor();
    await this.waitForRecaptcha();
    return this;
  }

  async submitEmpty(): Promise<this> {
    await this.submitButton.click();
    return this;
  }

  /** Fills the form, clicks «Buat Akun» and returns the sign-up API status. */
  async register(account: NewAccount): Promise<number> {
    return (await this.registerWithResponse(account)).status;
  }

  /** Fills and submits; returns the register API status and its Retry-After (seconds) on a 429. */
  async registerWithResponse(account: NewAccount): Promise<{ status: number; retryAfter?: number }> {
    await this.field('Nama Depan').fill(account.firstName);
    await this.field('Nama Belakang').fill(account.lastName);
    await this.field('Email').fill(account.email);
    await this.field('Password').fill(account.password);
    await this.field('Konfirmasi Password').fill(account.password);
    return this.submitFilled();
  }

  /** Submits the form as it is filled (again after a 429). */
  async submitFilled(): Promise<{ status: number; retryAfter?: number }> {
    const [response] = await Promise.all([
      this.browser.waitForResponse((r: any) => r.request().method() === 'POST' && /\/auth(\/|\?|$)/.test(r.url()) && !/sign_in/.test(r.url()), { timeout: 30_000 }),
      this.submitButton.click(),
    ]);
    const header = response.headers['retry-after'] ?? response.headers['ratelimit-reset'] ?? response.headers['x-ratelimit-reset'];
    const seconds = Number(header);
    return { status: response.status, retryAfter: Number.isFinite(seconds) && seconds > 0 && seconds < 1e6 ? seconds : undefined };
  }
}
