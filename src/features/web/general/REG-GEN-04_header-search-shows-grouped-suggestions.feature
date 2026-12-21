@priority:P1 @REG-GEN-04 @HW-007 @severity:critical
Feature: Header › Pencarian
  HW-007 Guest types a keyword in the header search and sees grouped suggestions

  Scenario: [Guest] Typing "jantung" in the header search shows suggestions grouped by type
    Given the guest opens the home page
    When the guest types the suggestion keyword in the header search
    Then a suggestion panel shows the group "Spesialis & Subspesialis" with "Jantung (Kardiologi)"
    And the suggestion panel also shows the groups "Artikel" and "Berita"
