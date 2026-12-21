@priority:P2 @REG-DOK-05 @HW-023 @severity:normal @as-patient @unfavorite
Feature: Layanan › Dokter Hermina › Profil Dokter › Favorit
  HW-023 Patient marks a doctor as favorite (Before/After: the QA doctor is not a favorite)

  Scenario: [Patient] The heart stays filled after reload and a second click removes the favorite
    Given the patient opens the QA doctor's profile
    And the doctor is not a favorite
    When the patient clicks the heart
    And the patient reloads the profile
    Then the doctor is a favorite
    When the patient clicks the heart
    And the patient reloads the profile
    Then the doctor is not a favorite
