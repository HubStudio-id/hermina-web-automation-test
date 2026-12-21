@priority:P1 @REG-KK-01 @HW-053 @severity:normal
Feature: Konten Kesehatan › Artikel
  HW-053 Guest opens the article list and reads an article

  Scenario: [Guest] «Artikel Kesehatan» shows cards with title, date and reading count, and the first article opens with its content
    Given the guest opens the article list
    Then each article card shows a title, a date and "Dibaca <n>x"
    When the guest opens the first article
    Then the article page shows the same title and its full content
