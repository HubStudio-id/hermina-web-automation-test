# Hermina Web Automation Test

![Node.js](https://img.shields.io/badge/Node.js-26.12%2B-orange)
![Playwright](https://img.shields.io/badge/Playwright-Chromium-blue)
![Cucumber](https://img.shields.io/badge/Cucumber-BDD-brightgreen)
![Allure](https://img.shields.io/badge/Allure-Report-red)

Hermina Web Automation Test is a pre-release regression suite for the Hermina Web public site and Patient Portal. It is built with Playwright, Cucumber BDD, TypeScript, and Allure reporting, with GitHub Actions used for CI execution. It runs against staging.

---

## Project Architecture

- Uses the Page Object Model (POM) to separate UI actions from test scenarios.
- Uses Gherkin feature files so regression cases remain readable and traceable.
- Groups features, steps, and page objects by site area.
- Reuses authenticated sessions to reduce sign-in rate-limit failures.
- Keeps test data in `src/testdata/` and credentials in environment variables only.
- Generates Cucumber and Allure reports for local and CI runs.

---

## Project Structure

```text
hermina-web/
├── .github/                          GitHub Actions workflow
├── src/                              Source code automation
│   ├── features/                     Gherkin scenarios
│   ├── steps/                        Cucumber step definitions
│   ├── pages/                        Playwright Page Object Models
│   ├── support/                      World, hooks, fixtures, and evidence screenshots
│   ├── utils/                        API and general-purpose helpers
│   └── testdata/                     Test data and supporting files
├── tools/                            Runner, account, auth, and report utilities
└── reports/                          Generated test reports
    ├── hermina-web-regression/       Full regression report output
    └── hermina-web-smoke/            Smoke test report output
```

---

## Regression Coverage

| Area | Coverage |
|:--|:--|
| **General** | Home page, menu, language switch, header search, footer, and not-found pages |
| **Doctors & Appointments** | Doctor list, search, filters, profile schedule, favorite, and booking |
| **Hospitals & Featured Services** | Branch list and profile, featured services, branch doctors, and specialty doctors |
| **Content & Information** | Articles, diseases, news and events, contact numbers, and careers |
| **Customer Voice & Services** | Feedback, Tanya Dokter, partner packages, and Hermina Run |
| **Account & Patient Portal** | Login, registration, logout, deleted account, dashboard, profiles, insurance, and appointments |

Test cases are organized in `src/features/web/<area>/` and tagged with priority, regression ID, Notion test case ID,
severity, and the account session they use.

---

## CI/CD

The workflow is defined in `.github/workflows/hermina-web-automation-test.yml`.

| Trigger | Suite |
|:--|:--|
| Pull request | Smoke |
| Push to `main` | Smoke |
| Manual trigger | Smoke or Regression |
| Every Monday at 03:00 WIB | Full Regression |

The pipeline flow is:

```text
Checkout Repository
   |
Setup Node.js
   |
Install Dependencies and Chromium
   |
Load HERMINA_WEB_ENV_FILE Secret
   |
Validate TypeScript and Cucumber Steps
   |
Run Smoke or Full Regression
   |
Generate Allure and Cucumber Reports
   |
Check Generated Allure Report
   |
Upload Test Reports as Artifact
   |
Upload Report for GitHub Pages
   |
Deploy Allure Report to GitHub Pages
   |
Notify Slack
```

Add a repository secret named `HERMINA_WEB_ENV_FILE` containing the full `.env` content, and `SLACK_WEBHOOK_URL` for
the Slack summary. GitHub Actions creates a temporary `.env` on the runner. Keep credentials, tokens, verification
links, and Playwright traces private.

### Latest Execution Status

[![Hermina Web Automation Test](https://github.com/HubStudio-id/hermina-web-automation-test/actions/workflows/hermina-web-automation-test.yml/badge.svg)](https://github.com/HubStudio-id/hermina-web-automation-test/actions/workflows/hermina-web-automation-test.yml)

---

## How to Setup

Requirements:

- Node.js 26.12.1 or newer
- npm
- Chromium dependencies supported by Playwright

Install the project:

```bash
git clone https://github.com/HubStudio-id/hermina-web-automation-test.git
cd hermina-web-automation-test
npm install
npx playwright install chromium
```

Create a local `.env` file from the committed template, then fill in the approved QA credentials and Gmail API values
needed by registration scenarios. Keep the file private with mode `600`; it must never be committed.

```bash
cp .env.example .env
chmod 600 .env
```

Prepare or refresh reusable authenticated sessions:

```bash
npm run bdd:accounts
npm run bdd:auth
```

---

## How to Run Tests

Run the smoke test:

```bash
npm run bdd:smoke
```

Run the regression test:

```bash
npm run bdd:all
```

Run one specific scenario by its name:

```bash
NODE_OPTIONS='--import tsx' npx cucumber-js \
  --name 'An unknown branch URL answers 404'
```

Run the validation gate without opening a browser:

```bash
npm run bdd:check
```

Run a clean cycle and open the Allure report:

```bash
npm run bdd:fresh
```

Or build and open the current report separately:

```bash
npm run bdd:report
```

---

## Test Reports

After each CI/CD test execution, the framework automatically generates and delivers the following reports:

- **Allure Report**
  - Detailed test execution results
  - Passed, failed, and broken test results
  - Annotated screenshot evidence for every expected result
  - [Click here to see the Live Allure Report](https://hubstudio-id.github.io/hermina-web-automation-test/)

- **Slack Notifications**
  - Automated test result summary per site area
  - Direct links to the Live Allure Report and GitHub Actions pipeline
  - Posted to **#qa-test-report** for push, manual, and scheduled runs on `main`

The test runner stores local reports under `reports/`:

```text
reports/
├── hermina-web-smoke/          Smoke Allure, Cucumber, and trace outputs
└── hermina-web-regression/     Full regression Allure, Cucumber, and trace outputs
```
