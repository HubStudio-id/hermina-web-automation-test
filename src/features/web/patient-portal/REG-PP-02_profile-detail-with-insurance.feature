@priority:P2 @REG-PP-02 @HW-092 @severity:normal @as-patient
Feature: Hermina Pasien Dashboard › Profil › Profil Terdaftar
  HW-092 Patient opens a profile detail (reserved profile «Neil Auto» with BCA Life)

  Scenario: [Patient] «Profil Terdaftar» shows the identity fields and «Jaminan Terdaftar» lists BCA Life with its member number
    Given the patient opens the dashboard
    When the patient opens the second profile
    Then "Profil Terdaftar" shows the second profile's NIK, email, name, birth date, phone and gender
    And "Jaminan Terdaftar" lists the reserved insurance with its member number
    And "Tambah Jaminan", "Edit Profil" and "Hapus Profil" show
