@priority:P1 @REG-PP-01 @HW-091 @severity:critical @as-patient
Feature: Hermina Pasien Dashboard › Profil
  HW-091 Patient opens the patient dashboard and the profile list

  Scenario: [Patient] The dashboard shows the account, the side menu and both profiles with birth date and insurance count
    Given the patient opens the dashboard from the header "Profil"
    Then "Hermina Pasien Dashboard" shows the account name and email
    And the side menu has "Profil", "Riwayat Kesehatan" with "Janji Temu Dokter", "Pesanan Layanan", "Hasil Pemeriksaan", then "Pengaturan" and "Keluar"
    And "Daftar Profil" shows every profile from the profile API with its birth date and insurance count
    And "Tambah Profil Pasien" and "Hapus Akun" show
