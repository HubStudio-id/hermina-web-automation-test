@priority:P2 @REG-PL-02 @HW-113 @severity:critical @as-patient
Feature: Layanan › Pesan Layanan › Kemitraan › Paket Layanan
  HW-113 Patient checks a partner package with an unregistered employee ID

  Scenario: [Patient] «Cek Kecocokan Data» with an employee ID that is not enrolled answers 403 and shows «Data Tidak Ditemukan»
    Given the patient opens the partner package "Paket MCU Anak Perusahaan 1 C"
    Then "Cek Kecocokan Data" is disabled before a patient and an employee ID are given
    When the patient chooses the second profile and types the unregistered employee ID
    And the patient clicks "Cek Kecocokan Data"
    Then the enrollment check answers 403
    And the "Data Tidak Ditemukan" dialog asks to contact the company
