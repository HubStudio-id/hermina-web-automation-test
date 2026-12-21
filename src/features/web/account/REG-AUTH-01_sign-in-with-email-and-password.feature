@priority:P1 @REG-AUTH-01 @HW-083 @severity:blocker @sign-in-form @sign-ins-1
Feature: Masuk
  HW-083 Patient signs in with email and password (own context; the shared session is untouched)

  Scenario: [Patient] Email + password opens the site signed in and «Profil» opens the patient dashboard
    Given the patient opens the sign-in page
    When the patient signs in with the automation account
    Then the sign-in API answers 200 and the site leaves "/login"
    And the header shows "Profil" instead of "Masuk"
    When the patient clicks "Profil" in the header
    Then the patient dashboard opens with the account name and email
