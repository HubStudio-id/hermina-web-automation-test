@priority:P2 @REG-PP-06 @HW-101 @severity:normal @as-patient
Feature: Hermina Pasien Dashboard › Riwayat Kesehatan › Janji Temu Dokter › Detail Janji Temu
  HW-101 Patient opens an appointment detail and closes it (fixture: a cancelled booking with the QA doctor).
  Reload: the detail closes (QA lead, 21 Dec 2026: expected behaviour). HW-101 in Notion still says reload reopens the
  same detail; update the TC.

  Scenario: [Patient] The detail shows doctor, hospital, date, hour, patient, payment and queue number; closing hides it; a reload closes it
    Given the patient opens "Janji Temu Dokter" on "Terselesaikan"
    When the patient opens the first "Detail Janji Temu"
    Then the detail shows the doctor, "Janji temu dengan … di <hospital>", specialty, date, hour, "Pasien", "Metode Pembayaran" and "No. Antrian"
    And the URL carries "detail=<id>"
    When the patient closes the detail
    Then the detail is hidden
    When the patient opens the first "Detail Janji Temu"
    And the patient reloads the page
    Then the detail is closed and the appointment list shows
