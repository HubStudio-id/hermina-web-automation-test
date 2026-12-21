@priority:P1 @REG-PP-05 @HW-100 @severity:critical @as-patient
Feature: Hermina Pasien Dashboard › Riwayat Kesehatan › Janji Temu Dokter
  HW-100 Patient views upcoming and finished appointments (fixture: at least one cancelled booking)

  Scenario: [Patient] «Mendatang» and «Terselesaikan» keep ?status= in the URL and finished bookings show «Dibatalkan» with doctor, hospital, date and hour
    Given the patient opens "Janji Temu Dokter"
    Then the URL keeps "?status=upcoming" and "Mendatang" is selected
    And "Mendatang" shows the upcoming bookings from the API or "No data"
    When the patient switches to "Terselesaikan"
    Then the URL keeps "?status=completed"
    And at least one finished booking shows status "Dibatalkan" with the doctor, specialty, hospital, date, hour and "Detail Janji Temu"
