@priority:P2 @REG-RS-05 @HW-045 @severity:normal
Feature: Layanan › Spesialis
  HW-045 Guest opens the specialty list and one specialty.
  Uses «Anak (Pediatri)», which has doctors on staging (QA lead, 21 Dec 2026). The specialty page itself shows only
  «N Dokter» and «Lihat Dokter»; the doctors are listed on /doctors/specialist/<slug> behind that button. (Until
  21 Dec the case looked for doctor links on the specialty page and called Akupuntur empty: an automation error.)

  Scenario: [Guest] «Spesialis Kami» lists specialties and «Lihat Dokter» on «Anak (Pediatri)» lists its doctors
    Given the guest opens the specialty list
    Then "Spesialis Kami" lists the specialties from the specialty API
    When the guest opens the specialty "Anak (Pediatri)"
    Then the specialty page shows its name and at least one doctor in "N Dokter"
    When the guest clicks "Lihat Dokter" on the specialty page
    Then the doctor list of that specialty shows the doctors from the doctor API
