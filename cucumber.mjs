// Cucumber (BDD) runner for the Hermina Web regression features. Run through the npm scripts (they prepare sessions):
//   npm run bdd:all      full run: sessions once, main set (parallel), then the sign-in phase (one at a time)
//   npm run bdd:smoke    the 16 Smoke TCs (@priority:P1), same phases
//   npm run bdd          main set only          npm run bdd:sign-in   sign-in phase only
//   npm run bdd:report   build and open the Allure report (Allure 3, no Java)
// BDD_EXCLUDE='@tag,@tag' drops tags for one run; BDD_WORKERS sets the parallel workers (default 5).
const workers = Number(process.env.BDD_WORKERS ?? 5);
const kind = process.env.REPORT_KIND === 'smoke' ? 'smoke' : 'regression';
const root = `reports/hermina-web-${kind}`;
const formats = (name) => [
  process.env.BDD_PLAIN === '1' ? 'progress' : 'progress-bar',
  `html:${root}/cucumber/report-${name}.html`,
  `json:${root}/cucumber/report-${name}.json`,
  'summary',
  'allure-cucumberjs/reporter',
];
const common = {
  paths: ['src/features/**/*.feature'],
  import: ['src/support/**/*.ts', 'src/steps/**/*.ts'],
  formatOptions: {
    snippetInterface: 'async-await',
    resultsDir: `${root}/allure-results`,
    labels: [
      { pattern: [/^@priority:(P1|P2)$/], name: 'priority' },
      { pattern: [/@(REG-[A-Z]+-\d+)$/], name: 'regression-case' },
      { pattern: [/@(HW-\d+)$/], name: 'test-case' },
      { pattern: [/^@severity:(blocker|critical|normal|minor|trivial)$/], name: 'severity' },
    ],
  },
  // BDD_RETRY=1 (set in CI) runs a failed main-set scenario once more; a pass on retry is reported as flaky, not hidden.
  // The sign-in profiles never retry: a second attempt would register another account and burn the register rate limit.
  retry: Number(process.env.BDD_RETRY ?? 0),
};

const exclude = (tags) => (process.env.BDD_EXCLUDE ? `(${tags}) and not (${process.env.BDD_EXCLUDE.split(',').join(' or ')})` : tags);
// Scenarios that sign in (or register) through the form run after the main set, one at a time.
const MAIN = 'not @sign-in-form and not @account-create';
const SIGN_IN = '@sign-in-form or @account-create';

export default { ...common, format: formats('main'), tags: exclude(MAIN), parallel: workers };
export const p1 = { ...common, format: formats('p1'), tags: exclude(`@priority:P1 and ${MAIN}`), parallel: workers };
export const p1signin = { ...common, format: formats('p1-sign-in'), tags: exclude(`@priority:P1 and (${SIGN_IN})`), parallel: 1, retry: 0 };
export const signin = { ...common, format: formats('sign-in'), tags: exclude(SIGN_IN), parallel: 1, retry: 0 };
