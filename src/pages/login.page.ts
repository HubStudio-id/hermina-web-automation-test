// «Masuk ke Akun Anda» (/id/login). Submitting waits for the sign-in API and returns its HTTP status.
import { BasePage, API } from './base.page';
import { urls } from '../testdata';

export class LoginPage extends BasePage {
  get pageHeading() { return this.heading('Masuk ke Akun Anda'); }
  get emailField() { return this.screen.getByLabel('Email'); }
  get passwordField() { return this.screen.getByLabel('Password'); }
  get submitButton() { return this.screen.getByRole('button', { name: 'Masuk' }).last(); }
  get registerButton() { return this.button('Daftar'); }
  get googleButton() { return this.button('Masuk atau Daftar dengan Google'); }
  get appleButton() { return this.button('Masuk atau Daftar dengan Apple'); }
  get passkeyButton() { return this.button('Masuk dengan Passkey'); }

  async open(): Promise<this> {
    await this.openUrl(urls.page('/login'));
    await this.pageHeading.waitFor();
    await this.waitForRecaptcha();
    return this;
  }

  async fill(email: string, password: string): Promise<this> {
    await this.emailField.fill(email);
    await this.passwordField.fill(password);
    return this;
  }

  /** Clicks «Masuk» and returns the sign-in API status (200 = signed in). */
  async submit(timeout = 30_000): Promise<number> {
    const [response] = await Promise.all([this.browser.waitForResponse(API.signIn, { timeout }), this.submitButton.click()]);
    return response.status;
  }

  async signInAs(user: { username: string; password: string }): Promise<number> {
    await this.open();
    await this.fill(user.username, user.password);
    const status = await this.submit();
    if (status === 200) await this.browser.waitForURL(/^(?!.*\/login).*$/);
    return status;
  }
}
