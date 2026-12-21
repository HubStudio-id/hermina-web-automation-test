@priority:P2 @REG-JT-03 @HW-030 @severity:normal @as-patient
Feature: Layanan › Dokter Hermina › Profil Dokter › Buat Janji › Pilih Pasien
  HW-030 Patient chooses a patient profile and the payment method

  Scenario: [Patient] «Pilih Pasien» lists both profiles and «+ Tambah Pasien»; «Metode Bayar» defaults to «Pribadi» and offers «Jaminan»
    Given the patient opens the QA doctor's booking panel
    When the patient opens "Pilih Pasien"
    Then the options are every profile on the account plus "Tambah Pasien"
    And "Metode Bayar" shows "Pribadi"
    When the patient opens "Metode Bayar"
    Then the payment options include "Pribadi" and "Jaminan"
