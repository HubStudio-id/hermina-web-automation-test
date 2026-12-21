@priority:P1 @REG-RS-02 @HW-040 @severity:normal
Feature: Layanan › Rumah Sakit Kami › Profil Cabang
  HW-040 Guest opens a branch profile and sees the header and contacts

  Scenario: [Guest] Hermina Kemayoran shows breadcrumb, a moving photo carousel and the contact bar
    Given the guest opens the profile of branch "hermina-kemayoran"
    Then the breadcrumb reads "Beranda › Rumah Sakit › RS Hermina Kemayoran" and "Lihat Layanan Unggulan" shows
    When the guest moves the photo carousel forward
    Then the counter moves from "1 / N" to "2 / N"
    And the contact bar shows a phone with IGD, WhatsApp, the address, "Petunjuk arah", Instagram and TikTok
