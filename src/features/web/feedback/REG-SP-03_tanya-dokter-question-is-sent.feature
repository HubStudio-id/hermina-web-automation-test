@priority:P2 @REG-SP-03 @HW-073 @severity:normal @as-patient
Feature: Layanan › Tanya Dokter Hermina
  HW-073 Guest sends a question to a doctor: the guest is asked to sign in first (REG-SP-03_tanya-dokter-asks-guest-to-sign-in.feature),
  then the signed-in patient sends it. Creates one question per run (no delete; approved 15 Dec 2026).

  Scenario: [Patient] The disclaimer shows and a question is sent successfully
    Given the patient opens Tanya Dokter
    Then the disclaimer that the feature does not replace a consultation shows
    When the patient sends the Tanya Dokter question
    Then the question API accepts it and a success message shows
