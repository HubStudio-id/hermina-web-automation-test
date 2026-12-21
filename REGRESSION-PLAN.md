# Hermina Web regression suite — plan (15 Dec 2026)

Scope: every test case in [Test Case Hermina Web](https://app.notion.com/p/4378f4e325e1800d804ced49e2bd1ddb) with
Category **Regression** or **Smoke** (51 TCs: HW-001 … HW-113; 15 of them Smoke; P1 = those 15 plus HW-035, merged into the Smoke case REG-JT-04; re-checked against Notion 21 Dec 2026). The TC list was written on
15 Dec 2026 from exploring staging; there is no PRD for Hermina Web as a whole (Notion page, «PRD»).

Environment: staging only — web `https://next.herminahospitals.com`, API `https://api.herminahospital.com/api/v1`
(Hermina Core **staging**; production is `api.herminahospitals.com`, sources: Confluence «Application Endpoint
Mapping» v8, «WhatsApp Flow booking» v6). Staging shares its database with sandbox.

Rules used to pick a case (column **Rules**):

1. Core & critical feature
2. Frequent code change / defect area (not measured yet: needs `gh` access to `herminadev/hermina-web-nextjs`)
3. Highly integrated (web ↔ Core API state, e-mail, SIMRS booking)
4. Past defect (finding or bug key in **Source**)
5. Happy path / sanity
6. Boundary value
7. Production defect (none found yet; Slack scan before the first run)

**Pri** — P1: every release (= the 16 Smoke TCs, the post-deploy check, target < 15 min). P2: full run before release.
**Severity** — `blocker`: the core path stops · `critical`: security/access rule or core flow fails · `normal`: works
wrongly with a workaround · `minor`/`trivial`: label/cosmetic.
**Mode** — `e2e`: read-only or self-restoring · `e2e+`: writes QA data each run that a hook removes or that stays
(cost in the row).

Accounts (handles, values only in `.env`): `patient` = `qa+auto-patient@hubstudio.id` («QA-AUTO Pasien»), created
by the suite; holds two profiles and one insurance. `guest` = no session. The TC sheet names
a personal account; the suite does **not** use it (house rule «automation accounts only»).

Scenario prefixes: `[Guest]` (not signed in), `[Patient]` (signed in as `patient`).

## A. Umum — home, menu, language, search, footer, not-found pages (`web/general`)

| ID | Scenario | Rules | Pri | Severity | Mode | Account | Source |
|---|---|---|---|---|---|---|---|
| REG-GEN-01 | Home shows the hero «Memberikan Upaya Terbaik», the doctor section and the footer | 1 5 | P1 | blocker | e2e | guest | HW-001 |
| REG-GEN-02 | Every hamburger-menu group lists its items and each item opens without an error | 1 5 | P1 | critical | e2e | guest | HW-003 |
| REG-GEN-03 | Language switch ID → EN → ID on /branch | 1 5 | P1 | normal | e2e | guest | HW-005 |
| REG-GEN-04 | Header search «jantung» shows grouped suggestions | 1 5 | P1 | critical | e2e | guest | HW-007 |
| REG-GEN-05 | Header search Enter → /search tabs and «Hapus Pencarian» | 1 3 | P2 | normal | e2e | guest | HW-008 (finding: raw « » in news description) |
| REG-GEN-06 | Footer shortcuts and social/store links | 1 3 | P2 | normal | e2e | guest | HW-010 |
| REG-GEN-07 | Unknown branch URL → not-found page + HTTP 404; unknown doctor URL → note (TC flagged «Perlu verifikasi»: today 200 + toast) | 1 4 | P2 | normal | e2e | guest | HW-109 (was REG-SEO-01; moved to Umum 21 Dec 2026, QA lead) |

## B. Cari Dokter (`web/doctors`)

| ID | Scenario | Rules | Pri | Severity | Mode | Account | Source |
|---|---|---|---|---|---|---|---|
| REG-DOK-01 | Doctor list shows cards, search box, «Filter», «Cari» | 1 5 | P1 | blocker | e2e | guest | HW-013 |
| REG-DOK-02 | Search «Asrul» narrows the list to dr. Asrul Muhadi, Sp.B | 1 3 | P2 | critical | e2e | guest | HW-014 |
| REG-DOK-03 | Filter by branch + specialty (+ sub-specialty disabled until specialty) | 1 3 | P2 | normal | e2e | guest | HW-017 |
| REG-DOK-04 | Doctor profile shows this week's schedule (Padma card) | 1 5 | P1 | blocker | e2e | guest | HW-020 |
| REG-DOK-05 | Favorite heart persists after reload and un-favorites (hook restores «not favorite») | 1 3 | P2 | normal | e2e | patient | HW-023 |

## C. Janji Temu (`web/appointments`)

| ID | Scenario | Rules | Pri | Severity | Mode | Account | Source |
|---|---|---|---|---|---|---|---|
| REG-JT-01 | Booking panel: location, clinic, date (30 days, past disabled), hours | 1 5 | P1 | blocker | e2e | patient | HW-027 (open question: hours outside schedule → note, not a fail, until PO answers) |
| REG-JT-02 | «Buat Janji» disabled until a patient is chosen | 1 6 | P2 | normal | e2e | patient | HW-028 |
| REG-JT-03 | «Pilih Pasien» lists both profiles + «+ Tambah Pasien»; «Metode Bayar» defaults «Pribadi», offers «Jaminan» | 1 3 | P2 | normal | e2e | patient | HW-030 |
| REG-JT-04 | Book an appointment → «Janji temu berhasil» → shows under «Mendatang» with «No. Antrian»; After hook cancels it | 1 3 5 | P1 | blocker | e2e+ | patient | HW-034 (1 booking created + cancelled per run) |
| ~~REG-JT-05~~ | Merged into REG-JT-04 (tag `@HW-035`): the second booking of the same slot → 422, no second booking | 1 4 6 | — | — | — | patient | HW-035 |
| REG-JT-06 | Guest sees «Masuk ke Akun Anda» instead of the booking panel | 1 | P2 | critical | e2e | guest | HW-037 |

## D. Rumah Sakit (`web/hospitals`)

| ID | Scenario | Rules | Pri | Severity | Mode | Account | Source |
|---|---|---|---|---|---|---|---|
| REG-RS-01 | Branch list → Hermina Kemayoran opens /branch/hermina-kemayoran | 1 5 | P1 | critical | e2e | guest | HW-039 |
| REG-RS-02 | Branch profile: breadcrumb, carousel counter, contact bar | 1 5 | P1 | normal | e2e | guest | HW-040 |
| REG-RS-03 | Featured-service chips and «Lihat semua» on a branch | 1 3 | P2 | normal | e2e | guest | HW-042 («Fasilitas pendukung» gone from every chip since 21 Dec 2026: noted, not asserted, QA lead; update the TC) |
| REG-RS-04 | Branch «Dokter» tab search narrows to this branch's doctor | 1 3 | P2 | normal | e2e | guest | HW-043 |
| REG-RS-05 | Specialty list → «Anak (Pediatri)» → «Lihat Dokter» lists its doctors (/doctors/specialist/anak-pediatri, doctor API) | 1 3 | P2 | normal | e2e | guest | HW-045 (QA lead 21 Dec 2026: Anak; the old Akupuntur red was an automation error — the specialty page never lists doctors) |

## E. Fasilitas Unggulan (`web/featured-services`)

| ID | Scenario | Rules | Pri | Severity | Mode | Account | Source |
|---|---|---|---|---|---|---|---|
| REG-FU-01 | Page shows total «23 fasilitas unggulan», hero carousel and cards | 1 5 | P1 | normal | e2e | guest | HW-047 |
| REG-FU-02 | Field chip «Ortopedi & Olahraga» shows as many cards as its count; «Semua» restores | 1 4 | P2 | normal | e2e | guest | HW-048 (finding: chip counts 16 vs 23 → note until PO answers) |
| REG-FU-03 | «Trauma Center» detail: description, hospitals, a doctor link that opens | 1 3 | P2 | normal | e2e | guest | HW-052 (TC names «Alergi Imunologi Center», which has no doctor on staging; `bdd:data-check` checks the service still has one) |

## F. Konten Kesehatan & Informasi (`web/health-content`, `web/information`)

| ID | Scenario | Rules | Pri | Severity | Mode | Account | Source |
|---|---|---|---|---|---|---|---|
| REG-KK-01 | Article list → first article opens with content | 1 5 | P1 | normal | e2e | guest | HW-053 |
| REG-KK-02 | Article search «stroke» and category «tips» | 1 3 | P2 | normal | e2e | guest | HW-054 |
| REG-KK-03 | Diseases A–Z: letter «A» → «Alergi» | 1 3 | P2 | normal | e2e | guest | HW-057 |
| REG-INF-01 | News & events: carousel, «Perusahaan», year, search, detail | 1 3 | P2 | normal | e2e | guest | HW-061 |
| REG-INF-02 | Contact numbers: search «Bekasi» shows phone + IGD | 1 3 | P2 | normal | e2e | guest | HW-064 |
| REG-INF-03 | Careers: Medical/Non Medical, filters, job detail | 1 3 | P2 | normal | e2e | guest | HW-068 |

## G. Suara Pelanggan & Tanya Dokter (`web/feedback`)

| ID | Scenario | Rules | Pri | Severity | Mode | Account | Source |
|---|---|---|---|---|---|---|---|
| ~~REG-SP-01~~ | Removed 21 Dec 2026 (QA lead): the feedback form's reCAPTCHA refuses every automated browser (API 422 «Verifikasi captcha gagal») | — | — | — | — | — | HW-069 (manual only) |
| REG-SP-02 | Feedback with required fields empty → errors, nothing sent | 1 6 | P2 | normal | e2e | guest | HW-070 |
| REG-SP-03 | Tanya Dokter: as guest the sign-in button shows; signed in, the question is sent (`/ask-doctors` 200) with a success notification | 1 3 | P2 | normal | e2e+ | guest + patient | HW-073 (two scenarios; 1 question per run, no delete, cost approved 15 Dec 2026; note: the notification only says «OK») |

## H. Pesan Layanan & Hermina Run (`web/service-package`, `web/hermina-run`)

| ID | Scenario | Rules | Pri | Severity | Mode | Account | Source |
|---|---|---|---|---|---|---|---|
| REG-PL-01 | Partner search «Amcor» → partner page with «Kembali ke Daftar Mitra» | 1 3 | P2 | normal | e2e | guest | HW-077 |
| REG-PL-02 | Unregistered employee ID → POST /ehc/enrollments/verify 403 + «Data Tidak Ditemukan» | 1 3 6 | P2 | critical | e2e | patient | HW-113 |
| REG-RUN-01 | Hermina Run landing: event card, «Lihat Detail Event», «Riwayat» | 1 5 | P2 | normal | e2e | guest | HW-080 |
| REG-RUN-02 | Registration steps 1–3 prefilled, nothing created before the last step | 1 3 | P2 | normal | e2e | patient | HW-081 |

## I. Akun (`web/account`)

| ID | Scenario | Rules | Pri | Severity | Mode | Account | Source |
|---|---|---|---|---|---|---|---|
| REG-AUTH-01 | Sign in with email + password → «Profil» opens the dashboard (`@sign-in-form`) | 1 5 | P1 | blocker | e2e | patient | HW-083 |
| REG-AUTH-02 | Wrong password → error, still signed out (`@sign-in-form`) | 1 4 | P2 | critical | e2e | patient | HW-084 |
| REG-AUTH-03 | Register: empty-field errors, «Daftar Akun Berhasil», confirmation e-mail, verify, sign in; After hook deletes the account («Hapus Akun») | 1 3 | P2 | critical | e2e+ | new `qa+auto-reg-<run>@` | HW-087 (finding: verify link lands on /en/login) |
| REG-AUTH-05 | An account deleted with «Hapus Akun» cannot sign in again: register → verify → sign in → delete (`DELETE /api/v1/account` 200) → same email/password refused (`/api/auth/login` ≥ 400, not 429), still on /login; message noted (today the generic «Email atau kata sandi tidak sesuai…») | 1 2 | P2 | critical | e2e | guest (own account) | QA lead request 15 Dec 2026, no Notion TC yet (1 qa+auto-reg account per run, deleted in the scenario; hook deletes it if the retry unexpectedly signs in) |
| REG-AUTH-04 | Sign out → «Konfirmasi Keluar» → /login; /profile redirects to /login (own session, never the shared one) | 1 5 | P2 | critical | e2e | patient | HW-089 |

## J. Portal Pasien (`web/patient-portal`)

| ID | Scenario | Rules | Pri | Severity | Mode | Account | Source |
|---|---|---|---|---|---|---|---|
| REG-PP-01 | Dashboard: name, e-mail, menu, «Daftar Profil» with both profiles | 1 5 | P1 | critical | e2e | patient | HW-091 |
| REG-PP-02 | Profile detail: identity fields + insurance under «Jaminan Terdaftar» | 1 3 | P2 | normal | e2e | patient | HW-092 |
| REG-PP-03 | Add a profile («Kirim» disabled until complete) → shows in list; After hook deletes it | 1 6 | P2 | normal | e2e+ | patient | HW-093 |
| REG-PP-04 | Add an insurance (BPJS note, «Simpan» disabled until complete) → listed; own throwaway profile «Rina Kusumawati» (so it never races PP-03), deleted by the hooks | 1 3 6 | P2 | normal | e2e+ | patient | HW-097 |
| REG-PP-05 | «Mendatang» / «Terselesaikan» tabs keep ?status=…, finished list shows «Dibatalkan» | 1 5 | P1 | critical | e2e | patient | HW-100 |
| REG-PP-06 | Appointment detail via ?detail=<id>, «Kembali» closes it, a reload closes it | 1 3 | P2 | normal | e2e | patient | HW-101 (reload closes the detail: expected, QA lead 21 Dec 2026; the TC still says it reopens — update the TC) |

## Totals

- 48 case IDs (REG-JT-05 merged into JT-04, REG-SP-01 and REG-SEO-02 removed, REG-SEO-01 → REG-GEN-07) in 49 feature files, 53 scenarios · P1 16 · P2 32 (HW-079, HW-069 and HW-111 not covered, below)
- Mode: e2e 41 · e2e+ 7
- Severity: blocker 6 · critical 13 · normal 30 · minor 0 · trivial 0
- Rule coverage: (1) 49 · (3) 31 · (4) 5 · (5) 22 · (6) 7 · (2) not measured · (7) 0

## Fixtures (reusable every run)

| Fixture | Used by | Effect per run | Rebuild |
|---|---|---|---|
| `qa+auto-patient@` account, verified | all `@as-patient`, AUTH-01/02/04 | none | `npm run bdd:accounts` (register + Gmail verify) |
| Profile «Lanz Auto» (account owner, id 145386; the dashboard header shows this name after a fresh sign-in) + «Neil Auto» (2nd, id 145387) — renamed by the QA lead 15 Dec 2026 (was «QA-AUTO Pasien» / «Dewi Lestari»); PP-02 reads NIK/phone from the profile API | JT-03, JT-04, PP-01, PP-02 | none | `npm run bdd:accounts` |
| Insurance «BCA Life» on «Neil Auto» (fictitious member no.) | PP-02 | none | same |
| One cancelled booking under «Terselesaikan» | PP-05, PP-06 | none (JT-04 adds one more cancelled booking each run) | first JT-04 run |
| Throwaway profiles «Siti Rahmawati» (PP-03), «Rina Kusumawati» + Allianz insurance (PP-04) | PP-03, PP-04 | created and deleted each run (Before + After hooks) | automatic |
| Favorite state of the QA doctor | DOK-05 | liked then unliked (`POST …/like`, `DELETE …/unlike`); hooks leave it unliked | automatic |
| Account `qa+auto-reg-<timestamp>@` | AUTH-03 | registered, verified by Gmail, deleted with «Hapus Akun» by the After hook | automatic |
| Tanya Dokter question | SP-03 | one question per run, **not deletable** (cost approved 15 Dec 2026) | — |
| Featured service with a related doctor («Trauma Center») | FU-03 | none | pick another in `data.featuredServices` if `bdd:data-check` reports 0 |
| Doctor dr. Asrul Muhadi, Sp.B (Kemayoran, Padma) with slots in 30 days | DOK-02/04, JT-* | — | ask dev if schedule disappears |

## Not covered yet

- **HW-069** (send feedback with every required field): removed 21 Dec 2026 by the QA lead — the feedback form's
  reCAPTCHA refuses every automated browser (API 422). Manual check only, unless staging gets a reCAPTCHA test key.
- **HW-111** (page titles + sitemap without «undefined»): REG-SEO-02 taken out 21 Dec 2026 by the QA lead (SEO is not
  in the regression scope). Last finding for the record: the sitemap listed `/id/faqs/undefined` 26 times because
  /public/faqs returns FAQs without a «slug».
- **HW-079** (order a partner package with a registered employee ID): needs an employee ID enrolled in a partner
  program on staging (TC note). Unblock: dev/admin enrols one for «Anak Perusahaan 1» and names it in the catalog.
- **Rule 2 evidence** (PR counts per area): no `gh` access checked yet for `herminadev/hermina-web-nextjs`.
- **Rule 7**: no production report scanned yet (Slack channel for Hermina Web unknown).

## Known reds and open questions (first runs, 15 Dec 2026)

Each red below was confirmed in two runs; the source of the expectation is the TC's Expected Result in Notion.

| Case | Finding | Classification |
|---|---|---|
| REG-GEN-05 (HW-008) | Search results show raw `&nbsp;` / `&gt;` in news snippets: [PE-2426](https://hubstudio.atlassian.net/browse/PE-2426) (web renders `plain` without decoding entities) | product, `@known-bug` |

Notes, not failures (open questions or doubtful TC wording): HW-027 hours outside the doctor's schedule (slot API returns
00:00–23:59 slots for a day whose schedule is 08:00–10:00); HW-048 chip counts add up to 16 vs «Semua» 23; HW-109 (REG-GEN-07) an
unknown doctor URL answers 200; HW-057 a disease entry opens its linked article (staging links «Alergi» to an unrelated
article); HW-080 «Riwayat» sends a guest to sign in; HW-073 success notification only says «OK»; HW-087 verify link
lands on /en/login.
