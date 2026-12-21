@priority:P2 @REG-PP-04 @HW-097 @severity:normal @as-patient @delete-created-profiles
Feature: Hermina Pasien Dashboard › Profil › Tambah Jaminan
  HW-097 Patient adds an insurance to a profile created for this test (profile and insurance deleted after)

  Scenario: [Patient] The BPJS note shows, «Simpan» waits for the terms, and the insurance is listed under «Jaminan Terdaftar»
    Given the patient has a throwaway profile for this test
    When the patient opens that profile and clicks "Tambah Jaminan"
    Then the BPJS note "hanya dapat dilakukan melalui Mobile JKN" shows
    When the patient fills the new insurance with both card photos without ticking the terms
    Then "Simpan" is disabled
    When the patient ticks the insurance terms and saves
    Then the insurance API answers 201 and the new insurance shows under "Jaminan Terdaftar"
