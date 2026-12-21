@priority:P2 @REG-PP-03 @HW-093 @severity:normal @as-patient @delete-created-profiles
Feature: Hermina Pasien Dashboard › Profil › Tambah Profil Pasien
  HW-093 Patient adds a new patient profile (deleted after the scenario)

  Scenario: [Patient] «Kirim» is disabled until the form and terms are complete, and the new profile shows in «Daftar Profil»
    Given the patient opens the dashboard
    And the new profile is not on the account
    When the patient opens "Tambah Profil Pasien" and fills the new profile without ticking the terms
    Then "Kirim" is disabled
    When the patient ticks the terms
    Then "Kirim" is enabled
    When the patient sends the new profile
    Then the profile API answers 201 and the new profile shows in "Daftar Profil"
