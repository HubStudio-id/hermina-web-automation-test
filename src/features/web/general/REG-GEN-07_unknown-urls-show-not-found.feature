@priority:P2 @REG-GEN-07 @HW-109 @severity:normal
Feature: Halaman Tidak Ditemukan
  HW-109 Guest opens a branch or doctor URL that does not exist.
  Moved from REG-SEO-01 to Umum on 21 Dec 2026 (QA lead: no separate SEO area; the sitemap check REG-SEO-02 was taken out).
  Open question (TC «Perlu verifikasi»): the doctor URL answers 200 with «No data» today; reported as a note until PO answers.

  Scenario: [Guest] An unknown branch URL answers 404 with a not-found page and a way back
    When the guest opens the unknown branch URL
    Then the response is 404 and "Page Not Available" shows with a "Homepage" button

  Scenario: [Guest] An unknown doctor URL is noted (status and what shows)
    When the guest opens the unknown doctor URL
    Then the doctor API answers 404 for that slug
    And the page status and content are noted
