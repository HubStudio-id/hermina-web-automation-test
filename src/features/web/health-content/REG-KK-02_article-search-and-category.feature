@priority:P2 @REG-KK-02 @HW-054 @severity:normal
Feature: Konten Kesehatan › Artikel
  HW-054 Guest searches articles and filters by category

  Scenario: [Guest] Searching "stroke" shows stroke articles and category "tips" narrows the list
    Given the guest opens the article list
    When the guest searches articles for "stroke"
    Then every article title shown mentions "stroke"
    When the guest clears the search and picks the category "tips"
    Then the article API is asked for the category "tips" and returns at least one article
