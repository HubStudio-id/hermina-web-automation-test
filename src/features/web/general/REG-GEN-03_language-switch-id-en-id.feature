@priority:P1 @REG-GEN-03 @HW-005 @severity:normal
Feature: Header › Bahasa
  HW-005 Guest switches the site language from ID to EN and back

  Scenario: [Guest] Language switch ID → EN → ID keeps the branch page
    Given the guest opens the branch list in Indonesian
    When the guest switches the language to "EN"
    Then the URL is "/en/branch" and the page shows "Hermina Hospital Branches"
    And the language "EN" is selected
    When the guest switches the language to "ID"
    Then the URL is "/id/branch" and the page shows "Daftar Cabang RS Hermina"
    And the language "ID" is selected
