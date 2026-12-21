@priority:P2 @REG-PL-01 @HW-077 @severity:normal
Feature: Layanan › Pesan Layanan › Kemitraan
  HW-077 Guest searches a partner company and opens its packages

  Scenario: [Guest] Searching "Amcor" shows the partner, whose page has «Kembali ke Daftar Mitra» and its packages
    Given the guest opens the service package page
    Then the partner list has cards and pagination
    When the guest searches partners for "Amcor"
    Then every partner returned matches "Amcor"
    When the guest opens the partner "Amcor Flexibles Indonesia"
    Then the partner page shows "Kembali ke Daftar Mitra" and its URL ends with "/partnership"
