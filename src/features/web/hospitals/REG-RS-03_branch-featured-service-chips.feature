@priority:P2 @REG-RS-03 @HW-042 @severity:normal
Feature: Layanan › Rumah Sakit Kami › Profil Cabang › Layanan Unggulan
  HW-042 Guest switches between featured services on a branch.
  21 Dec 2026: the chips no longer show a «Fasilitas pendukung» section (it showed on 15–16 Dec). The QA lead asked to
  fix the case: the section is noted per chip, not asserted, until HW-042 in Notion is updated.

  Scenario: [Guest] Each service chip shows its own title and sections; «Lihat semua» shows every chip
    Given the guest opens the profile of branch "hermina-kemayoran"
    When the guest clicks "Lihat Layanan Unggulan"
    Then each of the chips "Heart Center", "Stroke Center & DSA", "Trauma Center" shows its own title with "Layanan yang Anda dapatkan" and "Lingkup pelayanan"
    And whether each chip shows "Fasilitas pendukung" is noted
    When the guest clicks "Lihat semua"
    Then the chips include "Mother & Child Center", "Medical Tourism", "Gigi Spesialistik", "Klinik Tumbuh Kembang (KTK)" and "Perina, NICU, PICU"
