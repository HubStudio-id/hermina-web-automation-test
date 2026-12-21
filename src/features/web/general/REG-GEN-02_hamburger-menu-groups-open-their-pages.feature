@priority:P1 @REG-GEN-02 @HW-003 @severity:critical
Feature: Header › Menu
  HW-003 Guest opens every group in the hamburger menu

  Scenario Outline: [Guest] Hamburger group "<group>" lists its items and one item opens its page
    Given the guest opens the home page
    When the guest opens the hamburger menu group "<group>"
    Then the group lists every item the TC names for "<group>"
    When the guest clicks the menu item "<item>"
    Then the page "<path>" opens without an error

    Examples:
      | group            | item              | path                 |
      | Perusahaan       | Karir             | /careers             |
      | Layanan          | Rumah Sakit Kami  | /branch              |
      | Konten Kesehatan | Artikel           | /articles            |
      | Informasi        | Nomor Hubung      | /contact-numbers     |
