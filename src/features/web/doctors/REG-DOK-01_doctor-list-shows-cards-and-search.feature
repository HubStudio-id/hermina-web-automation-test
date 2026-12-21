@priority:P1 @REG-DOK-01 @HW-013 @severity:blocker
Feature: Layanan › Dokter Hermina
  HW-013 Guest opens the doctor list

  Scenario: [Guest] Doctor list shows cards with specialty, name and hospital, plus search, «Filter» and «Cari»
    Given the guest opens the doctor list
    Then the list shows at least 10 doctor cards from the doctor API
    And each of the first cards shows its doctor's specialty and hospital from the API
    And the search box, "Filter" and "Cari" show above the list
