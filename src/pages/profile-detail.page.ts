// Profile detail dialog («Profil Terdaftar» + «Jaminan Terdaftar») opened from a card in «Daftar Profil».
import { BasePage } from './base.page';

export class ProfileDetailPage extends BasePage {
  get dialog() { return this.screen.getByRole('dialog').filter({ hasText: 'Profil Terdaftar' }); }
  get registeredHeading() { return this.dialog.getByText('Profil Terdaftar', { exact: true }); }
  field(label: 'NIK' | 'Email' | 'Nama' | 'Tanggal Lahir' | 'No Telpon' | 'Jenis Kelamin') { return this.dialog.getByLabel(label); }
  get insuranceHeading() { return this.dialog.getByRole('heading', { name: 'Jaminan Terdaftar' }); }
  get addInsuranceButton() { return this.dialog.getByRole('button', { name: /Tambah Jaminan$/ }); }
  get editProfileButton() { return this.dialog.getByRole('button', { name: 'Edit Profil' }); }
  get deleteProfileButton() { return this.dialog.getByRole('button', { name: 'Hapus Profil' }); }
  get closeButton() { return this.dialog.getByRole('button', { name: 'Close' }); }
}
