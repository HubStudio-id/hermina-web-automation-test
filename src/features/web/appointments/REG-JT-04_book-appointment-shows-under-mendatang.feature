@priority:P1 @REG-JT-04 @HW-034 @HW-035 @severity:blocker @as-patient @cancel-booking
Feature: Layanan › Dokter Hermina › Profil Dokter › Buat Janji › Konfirmasi Janji Temu
  HW-034 Patient books a doctor appointment and sees it under «Mendatang»; HW-035 the same profile cannot book the
  same doctor twice that day. One booking is created and cancelled per run (@cancel-booking).

  Scenario: [Patient] Booking shows «Janji temu berhasil», lands under «Mendatang» with a queue number, and a second booking that day is refused
    Given the patient opens the QA doctor's booking panel
    When the patient books the next free hour inside the schedule for the second profile, paying "Pribadi"
    Then the confirmation dialog showed the doctor, payment method, clinic, date, hour, patient and hospital
    And the "Janji temu berhasil" dialog says the queue number is sent by email and WhatsApp
    When the patient opens the booking from "Lihat Janji Temu"
    Then the booking shows under "Mendatang" and its detail shows "No. Antrian" and "Metode Pembayaran" "Pribadi"
    When the patient books the same doctor, date and profile again at another hour
    Then the booking API answers 422 with the duplicate-booking message
    And still only one booking with the QA doctor on that date shows under "Mendatang"
