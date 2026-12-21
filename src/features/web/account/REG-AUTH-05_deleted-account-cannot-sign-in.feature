@priority:P2 @REG-AUTH-05 @severity:critical @account-create @sign-ins-2 @delete-registered-account
Feature: Masuk
  Requested by the QA lead (15 Dec 2026; no Notion TC yet): an account closed with «Hapus Akun» must not sign in again.
  One qa+auto-reg-<timestamp>@ account per run: registered, verified, signed in, deleted, then the sign-in is retried.

  Scenario: [Guest] An account deleted with «Hapus Akun» cannot sign in again with the same email and password
    Given the guest opens the register page
    When the guest registers a new automation account
    Then the register API answers 201 and the "Daftar Akun Berhasil" dialog asks to check the email
    And the "Konfirmasi Akun Halo Hermina" email arrives addressed to the new name
    When the guest opens the verification link from the email
    Then the account is confirmed
    When the new account signs in
    And the account is deleted with "Hapus Akun"
    Then the delete API accepts it and the site leaves the dashboard
    When the deleted account signs in again with the same email and password
    Then the sign-in API refuses it
    And the user is still signed out on "/login"
    And the message shown for the deleted account is noted
