@priority:P2 @REG-SP-02 @HW-070 @severity:normal
Feature: Informasi › Suara Pelanggan
  HW-070 Guest sends feedback with required fields empty

  Scenario: [Guest] «Kirim» with the required fields empty shows an error under each and sends nothing
    Given the guest opens the feedback form
    When the guest clicks "Kirim" with the required fields empty
    Then the errors "Pilih rumah sakit yang dikunjungi", "Pilih bagian layanan" and "Tuliskan pesan Anda" show
    And no feedback request was sent
    And "Nama (Opsional)" has no error
