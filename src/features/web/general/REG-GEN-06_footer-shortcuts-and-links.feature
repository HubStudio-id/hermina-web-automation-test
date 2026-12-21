@priority:P2 @REG-GEN-06 @HW-010 @severity:normal
Feature: Footer
  HW-010 Guest uses the footer shortcuts

  Scenario: [Guest] Footer shortcuts open their pages and social/store links open Hermina's accounts in a new tab
    Given the guest opens the doctor list
    Then every footer shortcut opens its page
    And every social link and store badge opens in a new tab on its platform
    And the footer shows "Call Center (1500 488)" and "Kontak Gawat Darurat (IGD) 24 Jam"
