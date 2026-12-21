@priority:P1 @REG-JT-01 @HW-027 @severity:blocker @as-patient
Feature: Layanan › Dokter Hermina › Profil Dokter › Buat Janji
  HW-027 Patient picks location, clinic, date and hour in the booking panel.
  Open question (TC «Perlu verifikasi»): hours outside the doctor's schedule are listed; reported as a note until PO answers.

  Scenario: [Patient] The calendar allows 30 days ahead, disables past dates and lists hours for the chosen date
    Given the patient opens the QA doctor's booking panel
    Then "Pilih Lokasi Praktik" shows "Hermina Kemayoran" and "Klinik Bedah Umum Padma" is chosen
    And the calendar says "Janji temu dapat dilakukan untuk 30 hari ke depan", marks today and disables past dates
    When the patient chooses the booking date
    Then "Jam Konsultasi" lists hours for that date from the slot API
    And hours outside the doctor's schedule for that day are noted
