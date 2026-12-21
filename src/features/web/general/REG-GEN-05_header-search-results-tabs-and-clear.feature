@priority:P2 @REG-GEN-05 @HW-008 @severity:normal
Feature: Header › Pencarian › Hasil Pencarian
  HW-008 Guest presses Enter in the header search and filters the results page

  @known-bug
  Scenario: [Guest] Enter opens «Hasil Pencarian» with the doctor, each tab narrows, «Hapus Pencarian» clears (PE-2426)
    Given the guest opens the home page
    When the guest searches "Asrul" from the header and presses Enter
    Then "Hasil Pencarian" shows dr. Asrul Muhadi under "Dokter"
    When the guest opens the results tab "Dokter"
    Then only the "Dokter" group is shown
    When the guest clicks "Hapus Pencarian"
    Then the keyword and the results are cleared
    And no result text shows a raw HTML entity
