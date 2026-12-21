@priority:P2 @REG-AUTH-04 @HW-089 @severity:critical @sign-in-form @sign-ins-1
Feature: Hermina Pasien Dashboard › Keluar
  HW-089 Patient signs out from the patient dashboard (own fresh sign-in, so the shared saved session is not revoked)

  Scenario: [Patient] «Keluar» asks for confirmation, opens /login, and /profile then redirects to /login
    Given the patient signs in through the form in a fresh browser
    When the patient opens the dashboard and clicks "Keluar"
    Then the "Konfirmasi Keluar" dialog asks "Apakah Anda ingin mengakhiri sesi dan keluar sekarang?"
    When the patient confirms "Keluar"
    Then the site opens "/id/login"
    When the patient opens "/id/profile" directly
    Then the site redirects to "/id/login"
