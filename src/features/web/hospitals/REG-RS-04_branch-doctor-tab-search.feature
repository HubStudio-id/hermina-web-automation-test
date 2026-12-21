@priority:P2 @REG-RS-04 @HW-043 @severity:normal
Feature: Layanan › Rumah Sakit Kami › Profil Cabang › Dokter
  HW-043 Guest searches doctors inside the branch «Dokter» tab

  Scenario: [Guest] The «Dokter» tab lists this branch's doctors and "Asrul" narrows to dr. Asrul Muhadi, whose card opens his profile
    Given the guest opens the profile of branch "hermina-kemayoran"
    When the guest opens the branch tab "Dokter"
    Then the tab shows "Dokter RS Hermina Kemayoran"
    When the guest searches the branch doctors for the QA doctor
    Then every doctor returned practises at Hermina Kemayoran
    When the guest opens the QA doctor's card
    Then the QA doctor's profile opens
