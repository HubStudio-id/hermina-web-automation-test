@priority:P2 @REG-JT-02 @HW-028 @severity:normal @as-patient
Feature: Layanan › Dokter Hermina › Profil Dokter › Buat Janji
  HW-028 Patient cannot press «Buat Janji» before choosing a patient

  Scenario: [Patient] «Buat Janji» stays disabled with date and hour but no patient, and enables once a patient is chosen
    Given the patient opens the QA doctor's booking panel
    When the patient chooses the booking date and an hour inside the schedule
    Then "Buat Janji" is disabled
    When the patient chooses the second profile as patient
    Then "Buat Janji" is enabled
