@priority:P2 @REG-FU-02 @HW-048 @severity:normal
Feature: Layanan › Fasilitas Unggulan › Bidang
  HW-048 Guest filters featured services by field.
  Open question (TC «Perlu verifikasi»): chip counts add up to 16 while «Semua» shows 23; reported as a note.

  Scenario: [Guest] Chip «Ortopedi & Olahraga» shows as many cards as its count and «Semua» restores the list
    Given the guest opens the featured services page
    When the guest clicks the field chip "Ortopedi & Olahraga"
    Then the number of cards equals the count on the chip
    When the guest clicks the field chip "Semua"
    Then all 23 facility cards show again
    And the sum of the field chip counts compared with «Semua» is noted
