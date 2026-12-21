@priority:P1 @REG-RS-01 @HW-039 @severity:critical
Feature: Layanan › Rumah Sakit Kami
  HW-039 Guest opens the hospital branch list and opens one branch

  Scenario: [Guest] «Daftar Cabang RS Hermina» lists every branch and Hermina Kemayoran opens its profile
    Given the guest opens the branch list in Indonesian
    Then the list shows one card per hospital from the hospital API
    When the guest opens the branch "Hermina Kemayoran"
    Then the URL is "/id/branch/hermina-kemayoran"
