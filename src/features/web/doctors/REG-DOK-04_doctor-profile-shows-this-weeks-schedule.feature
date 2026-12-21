@priority:P1 @REG-DOK-04 @HW-020 @severity:blocker
Feature: Layanan › Dokter Hermina › Profil Dokter › Jadwal
  HW-020 Guest opens a doctor profile and sees this week's schedule

  Scenario: [Guest] dr. Asrul Muhadi's profile shows this week's range and the Padma schedule per day
    Given the guest opens the QA doctor's profile
    Then the header shows the doctor's name, "Bedah" and "Hermina Kemayoran"
    And "Jadwal berlaku untuk minggu ini" shows the current week's range
    And the "Klinik Bedah Umum Padma" card lists hours for the days Minggu to Sabtu
