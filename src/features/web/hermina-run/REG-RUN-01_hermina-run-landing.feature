@priority:P2 @REG-RUN-01 @HW-080 @severity:normal
Feature: Hermina Run
  HW-080 Guest opens the Hermina Run page

  Scenario: [Guest] The landing shows the event card from the active-run API and both buttons work
    Given the guest opens Hermina Run
    Then the event card shows the date, time, place, distances and quota of the active run
    When the guest clicks "Lihat Detail Event"
    Then the page scrolls to the event details
    When the guest clicks "Riwayat"
    Then the run history opens
