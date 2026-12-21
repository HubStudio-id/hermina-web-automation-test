@priority:P2 @REG-SP-03 @HW-073 @severity:normal
Feature: Layanan › Tanya Dokter Hermina
  HW-073 (guest half; the patient half is REG-SP-03_tanya-dokter-question-is-sent.feature)

  Scenario: [Guest] Tanya Dokter asks a guest to sign in before a question can be typed
    Given the guest opens Tanya Dokter
    Then "Silahkan masuk terlebih dahulu untuk melanjutkan" shows instead of the message field
    And the disclaimer that the feature does not replace a consultation shows
