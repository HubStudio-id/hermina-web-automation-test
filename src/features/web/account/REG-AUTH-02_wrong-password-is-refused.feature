@priority:P2 @REG-AUTH-02 @HW-084 @severity:critical @sign-in-form @sign-ins-1
Feature: Masuk
  HW-084 Patient signs in with a wrong password

  Scenario: [Patient] A wrong password shows «Email atau kata sandi tidak sesuai…» and stays signed out
    Given the patient opens the sign-in page
    When the patient signs in with the automation email and a wrong password
    Then the sign-in API refuses it
    And the message "Email atau kata sandi tidak sesuai. Silakan coba lagi atau lakukan reset kata sandi." shows
    And the user is still signed out on "/login"
