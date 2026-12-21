@priority:P2 @REG-RUN-02 @HW-081 @severity:normal @as-patient
Feature: Hermina Run › Pendaftaran
  HW-081 Patient starts the Hermina Run registration (never submitted)

  Scenario: [Patient] Registration step 1 shows the account email disabled and step 2 is prefilled from the profile
    Given the patient opens Hermina Run
    When the patient clicks "Daftar Run Sekarang"
    Then the route is the registration of the active run
    And step 1 shows the account email, disabled
    When the patient chooses the participant category "Umum (Individu)" and continues
    Then step 2 is prefilled with the account's name and email
    And no registration was created
