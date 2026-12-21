// «Hermina Pasien Dashboard» › Profil (/id/profile): account header, side menu, «Daftar Profil», add/delete profile.
import { BasePage, type Fixtures } from './base.page';
import { urls } from '../testdata';

export type NewProfile = { firstName: string; lastName: string; nik: string; birthDate: string; gender: string; email: string; whatsapp: string };

// Required marks («*») come from CSS ::before: part of the accessible name, not of the label text, so fields are found
// by role + a name that ends with the label.
export const PROFILE_FORM_FIELDS = { firstName: 'Nama Depan', lastName: 'Nama Belakang', nik: 'NIK', birthDate: 'Tanggal Lahir', gender: 'Jenis Kelamin', email: 'Email', whatsapp: 'No. Whatsapp' } as const;
const endsWith = (label: string) => new RegExp(`(^|\\s)${label.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}$`);

export class PatientDashboardPage extends BasePage {
  get dashboardHeading() { return this.heading('Hermina Pasien Dashboard'); }
  get profileListHeading() { return this.heading('Daftar Profil'); }
  get main() { return this.screen.locator('main'); }
  get sideMenu() { return this.main.getByRole('menu').first(); }
  menuItem(name: string) { return this.sideMenu.getByRole('menuitem', { name, exact: false }); }
  menuLink(name: string) { return this.sideMenu.getByRole('link', { name }); }
  get signOutButton() { return this.main.getByRole('button', { name: 'Keluar' }); }
  get addProfileButton() { return this.main.getByRole('button', { name: 'Tambah Profil Pasien' }); }
  get deleteAccountButton() { return this.main.getByRole('button', { name: 'Hapus Akun' }); }
  /** The card of one profile in «Daftar Profil» (its name is a <strong>). */
  profileCard(name: string) { return this.main.locator('strong', { hasText: name }).first(); }
  profileCardBox(name: string) { return this.main.locator('.ant-card, [class*="card"]').filter({ has: this.screen.locator('strong', { hasText: name }) }).first(); }
  get profileNames() { return this.main.locator('strong'); }

  // ---- «Keluar» ----
  get signOutDialog() { return this.screen.getByRole('dialog', { name: 'Konfirmasi Keluar' }); }
  async startSignOut(): Promise<this> {
    await this.signOutButton.click();
    await this.signOutDialog.waitFor();
    return this;
  }
  async confirmSignOut(): Promise<this> {
    await Promise.all([this.browser.waitForURL(/\/login/), this.signOutDialog.getByRole('button', { name: 'Keluar' }).click()]);
    return this;
  }

  // ---- «Hapus Akun» («Informasi Penting» dialog) ----
  get deleteAccountDialog() { return this.screen.getByRole('dialog', { name: 'Informasi Penting' }); }
  /** Deletes the signed-in account; returns the delete API status. */
  async deleteAccount(reason: string, password: string): Promise<number> {
    await this.deleteAccountButton.click();
    const d = this.deleteAccountDialog;
    await d.getByText('Lainnya', { exact: true }).click();
    await d.getByRole('textbox', { name: /Alasan menutup akun$/ }).fill(reason);
    await d.getByRole('textbox', { name: /Password$/ }).fill(password);
    await d.getByRole('checkbox').check();
    const [response] = await Promise.all([
      this.browser.waitForResponse((r: any) => ['DELETE', 'POST'].includes(r.request().method()) && /\/api\//.test(r.url()) && !/stats|rum/.test(r.url())),
      d.getByRole('button', { name: 'Hapus Akun Sekarang' }).click(),
    ]);
    return response.status;
  }

  // ---- «Hapus Profil» (from a profile detail) ----
  async deleteProfile(name: string): Promise<number> {
    const detail = await this.openProfile(name);
    await detail.deleteProfileButton.click();
    const confirm = this.screen.getByRole('dialog').filter({ has: this.screen.getByRole('heading', { name: 'Hapus Profil' }) });
    const [response] = await Promise.all([
      this.browser.waitForResponse((r: any) => r.request().method() === 'DELETE' && /\/api\/v1\/profiles\/\d+/.test(r.url())),
      confirm.getByRole('button', { name: 'Hapus Profil' }).click(),
    ]);
    return response.status;
  }

  // ---- «Tambah Profil Pasien» dialog ----
  get addDialog() { return this.screen.getByRole('dialog', { name: 'Tambah Profil Pasien' }); }
  formField(key: keyof typeof PROFILE_FORM_FIELDS) {
    return this.addDialog.getByRole(key === 'gender' ? 'combobox' : 'textbox', { name: endsWith(PROFILE_FORM_FIELDS[key]) });
  }
  get termsCheckbox() { return this.addDialog.getByRole('checkbox'); }
  get submitButton() { return this.addDialog.getByRole('button', { name: 'Kirim' }); }

  async open(): Promise<this> {
    await this.openUrl(urls.page('/profile'));
    await this.profileListHeading.waitFor();
    return this;
  }

  /** Waits for the profile list API after the dashboard opens (the cards render from it). */
  async openAndWaitForProfiles(): Promise<this> {
    await Promise.all([this.browser.waitForResponse(/\/api\/v1\/profiles\?/), this.openUrl(urls.page('/profile'))]);
    await this.profileListHeading.waitFor();
    return this;
  }

  async startAddProfile(): Promise<this> {
    await this.addProfileButton.click();
    await this.addDialog.waitFor();
    return this;
  }

  async fillProfile(p: NewProfile, { acceptTerms = true } = {}): Promise<this> {
    await this.formField('firstName').fill(p.firstName);
    await this.formField('lastName').fill(p.lastName);
    await this.formField('nik').fill(p.nik);
    await this.formField('birthDate').fill(p.birthDate);
    await this.formField('birthDate').press('Enter');
    await this.formField('gender').click();
    await this.screen.locator('.ant-select-dropdown:not(.ant-select-dropdown-hidden)').getByText(p.gender, { exact: true }).click();
    await this.formField('email').fill(p.email);
    await this.formField('whatsapp').fill(p.whatsapp);
    if (acceptTerms) await this.termsCheckbox.check();
    return this;
  }

  /** Clicks «Kirim» and returns the create-profile API status and the start of its body (validation messages). */
  async submitProfile(): Promise<{ status: number; body: string }> {
    const [response] = await Promise.all([
      this.browser.waitForResponse((r: any) => r.request().method() === 'POST' && /\/api\/v1\/profiles(\?|$)/.test(r.url())),
      this.submitButton.click(),
    ]);
    return { status: response.status, body: (await response.text().catch(() => '')).slice(0, 300) };
  }

  async openProfile(name: string) {
    await this.profileCard(name).click();
    const { ProfileDetailPage } = await import('./profile-detail.page');
    const detail = new ProfileDetailPage(this.f);
    await detail.registeredHeading.waitFor();
    return detail;
  }
}
