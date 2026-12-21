@priority:P2 @REG-FU-03 @HW-052 @severity:normal
Feature: Layanan › Fasilitas Unggulan › Detail Fasilitas
  HW-052 Guest opens a featured service detail

  Scenario: [Guest] «Trauma Center» shows its description, the hospitals that provide it and related doctors
    Given the guest opens the featured services page
    When the guest opens the facility "Trauma Center"
    Then the detail page "/featured-services/trauma-center" shows the title "Trauma Center" with its description
    And the detail lists at least one Hermina hospital and one doctor link that opens a doctor profile
