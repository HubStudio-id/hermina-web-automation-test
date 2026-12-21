@priority:P1 @REG-FU-01 @HW-047 @severity:normal
Feature: Layanan › Fasilitas Unggulan
  HW-047 Guest opens the featured services page

  Scenario: [Guest] The page shows the total, a hero carousel with counter and thumbnails, and one card per facility
    Given the guest opens the featured services page
    Then the page says "23 fasilitas unggulan" and shows 23 facility cards
    And the hero carousel shows a counter and thumbnails
    When the guest moves the hero carousel forward
    Then the hero counter shows "2 / N"
