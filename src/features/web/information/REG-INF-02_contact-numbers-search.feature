@priority:P2 @REG-INF-02 @HW-064 @severity:normal
Feature: Informasi › Nomor Hubung
  HW-064 Guest searches a hospital in the contact numbers

  Scenario: [Guest] Searching "Bekasi" shows Hermina Bekasi with its phone and IGD numbers
    Given the guest opens the contact numbers
    Then the table has the columns "Rumah Sakit" and "Kontak"
    When the guest searches the contact numbers for "Bekasi"
    Then the row of "Hermina Bekasi" shows its phone and IGD numbers from the hospital API
