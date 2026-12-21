@priority:P2 @REG-KK-03 @HW-057 @severity:normal
Feature: Konten Kesehatan › Penyakit A-Z
  HW-057 Guest browses diseases by letter and opens one

  Scenario: [Guest] Letter «A» lists only diseases starting with A and «Alergi» opens its page
    Given the guest opens the disease list
    When the guest picks the letter "A"
    Then every disease listed starts with "A"
    When the guest opens the disease "Alergi"
    Then the disease page "Alergi" opens with its content
