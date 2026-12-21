@priority:P2 @REG-JT-06 @HW-037 @severity:critical
Feature: Layanan › Dokter Hermina › Profil Dokter › Buat Janji
  HW-037 Guest sees a sign-in form instead of the booking panel

  Scenario: [Guest] The booking panel is replaced by «Masuk ke Akun Anda» while the schedule still shows
    Given the guest opens the QA doctor's profile
    Then the right panel shows "Masuk ke Akun Anda" with Google, Apple, Passkey, email and password, "Masuk" and "Daftar"
    And no booking control is shown
    And the schedule on the left still shows
