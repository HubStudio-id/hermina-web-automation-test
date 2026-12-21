@priority:P2 @REG-DOK-03 @HW-017 @severity:normal
Feature: Layanan › Dokter Hermina › Filter
  HW-017 Guest filters doctors by hospital, specialty and sub-specialty

  Scenario: [Guest] Filter Hermina Kemayoran + Anak (Pediatri) shows only matching doctors
    Given the guest opens the doctor list
    When the guest opens "Filter"
    Then "Pilih Sub Spesialis" is disabled until a specialty is chosen
    When the guest filters by branch "Hermina Kemayoran" and specialty "Anak (Pediatri)"
    Then every doctor returned practises at Hermina Kemayoran with specialty Anak (Pediatri)
