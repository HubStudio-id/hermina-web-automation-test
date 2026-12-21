@priority:P2 @REG-DOK-02 @HW-014 @severity:critical
Feature: Layanan › Dokter Hermina
  HW-014 Guest searches the doctor list by doctor name

  Scenario: [Guest] Searching "Asrul" shows only matching doctors, including dr. Asrul Muhadi, Sp.B at Hermina Kemayoran
    Given the guest opens the doctor list
    When the guest searches the doctor list for the QA doctor
    Then every doctor returned matches the keyword
    And the card of dr. Asrul Muhadi, Sp.B shows "Hermina Kemayoran"
