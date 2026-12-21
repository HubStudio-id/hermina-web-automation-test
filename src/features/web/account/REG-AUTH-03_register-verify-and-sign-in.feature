@priority:P2 @REG-AUTH-03 @HW-087 @severity:critical @account-create @sign-ins-1 @delete-registered-account
Feature: Daftar
  HW-087 Visitor creates a new account: one qa+auto-reg-<timestamp>@ account per run, deleted after with «Hapus Akun».
  Finding 15 Dec 2026: the verify link lands on /en/login (English) although registration was in ID — noted, not asserted.

  Scenario: [Guest] Empty form shows five errors; a filled form registers, the e-mail verifies, and the new account signs in with one profile
    Given the guest opens the register page
    When the guest clicks "Buat Akun" with all fields empty
    Then "<field> tidak boleh kosong!" shows under each of the 5 fields
    When the guest registers a new automation account
    Then the register API answers 201 and the "Daftar Akun Berhasil" dialog asks to check the email
    And the "Konfirmasi Akun Halo Hermina" email arrives addressed to the new name
    When the guest opens the verification link from the email
    Then the account is confirmed
    When the new account signs in
    Then "Daftar Profil" lists one profile with the account name and "0 Jaminan"
