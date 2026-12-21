@priority:P2 @REG-INF-01 @HW-061 @severity:normal
Feature: Informasi › Berita & Acara
  HW-061 Guest browses news and events and filters them

  Scenario: [Guest] The carousel shows date and type, «Perusahaan» and search narrow the list, and an item opens its detail
    Given the guest opens news and events
    Then the carousel shows a date and a type label
    When the guest switches news to "Perusahaan"
    Then the news API is asked for company news
    When the guest switches news to "Rumah Sakit" and searches "Padma"
    Then every news item listed mentions "Padma"
    When the guest opens the first news item
    Then the news detail opens with the same title
