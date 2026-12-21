@priority:P1 @REG-GEN-01 @HW-001 @severity:blocker
Feature: Beranda
  HW-001 Guest opens the home page and sees the hero and the doctor section

  Scenario: [Guest] Home shows the hero, the doctor section and the footer
    Given the guest opens the home page
    Then the hero heading "Memberikan Upaya Terbaik" shows with its three shortcuts
    And the doctor section lists at least one doctor card with "Lihat Semua Dokter"
    And the footer shows PT Medika Loka Manajemen, the call center and the Halo Hermina download links
