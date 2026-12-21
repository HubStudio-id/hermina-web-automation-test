@priority:P2 @REG-INF-03 @HW-068 @severity:normal
Feature: Perusahaan › Karir
  HW-068 Guest searches and filters job openings

  Scenario: [Guest] «Medical»/«Non Medical» and the category chip narrow the list, and a job card opens its detail
    Given the guest opens the careers page
    Then each job card shows its title, education and experience
    When the guest switches careers to "Medical"
    Then the job list changes to medical openings
    When the guest switches careers to "Non Medical" and picks the category "Administrasi"
    Then every job card shown belongs to "Administrasi"
    When the guest opens the first job
    Then the job detail opens with the same title
