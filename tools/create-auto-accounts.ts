// npm run bdd:accounts — builds the suite's reusable patient fixtures on staging, idempotently:
//   1. account qa+auto-patient@ (QA_USER_PATIENT / QA_PASS_PATIENT in .env): registered through /id/register and
//      verified through the confirmation e-mail (Gmail API) only when it cannot sign in yet;
//   2. saved session .auth/patient.json;
//   3. second profile «Dewi Lestari» (data.secondProfile) when missing;
//   4. one insurance on that profile when it has none (data.insurance).
// Nothing secret is printed: no password, token or verification link.
import { chromium, type Page } from 'playwright';
import '../src/utils/env';
import { account, data, urls } from '../src/testdata';
import { fixturesFor } from '../src/support/adapter';
import { blockTrackers } from '../src/support/trackers';
import { signInAndSave, statePath } from '../src/support/auth-state';
import { LoginPage, RegisterPage, PatientDashboardPage, InsuranceFormPage } from '../src/pages';
import { syntheticCardJpeg } from '../src/utils/card-image';
import { waitForEmail, linkIn } from '../src/utils/gmail';

const browser = await chromium.launch({ headless: process.env.HEADED !== '1' });
const fresh = async () => {
  const context = await browser.newContext();
  await blockTrackers(context);
  await context.addInitScript(() => { try { localStorage.setItem('has_completed_onboarding', 'true'); } catch {} });
  return { context, page: await context.newPage() };
};
const log = (s: string) => console.log(`[bdd:accounts] ${s}`);
const user = account(data.accounts.patient);
if (!user.username || !user.password) throw new Error('QA_USER_PATIENT / QA_PASS_PATIENT missing in .env');

// 1. Account
{
  const { context, page } = await fresh();
  const status = await new LoginPage(fixturesFor(page)).signInAs(user).catch((e) => { log(`sign-in error: ${(e as Error).message.split('\n')[0]}`); return 0; });
  await context.close();
  if (status === 200) log('account exists and signs in');
  else {
    log(`sign-in answered ${status}: registering ${user.username}`);
    const reg = await fresh();
    const since = new Date();
    const regStatus = await (await new RegisterPage(fixturesFor(reg.page)).open()).register({ firstName: data.patient.firstName, lastName: data.patient.lastName, email: user.username, password: user.password });
    if (regStatus !== 201) throw new Error(`register answered ${regStatus}`);
    const mail = await waitForEmail(user.username, since);
    await reg.page.goto(linkIn(mail, /awstrack|confirm/i));
    await reg.page.getByText(/Your account has been confirmed|berhasil dikonfirmasi/i).first().waitFor();
    await reg.context.close();
    log('registered and verified');
  }
}

// 2. Session
const signIn = await signInAndSave(browser, data.accounts.patient);
if (signIn !== 200) throw new Error(`sign-in for the session answered ${signIn}`);
log(`session saved to ${statePath(data.accounts.patient)}`);

// 3. Second profile
const context = await browser.newContext({ storageState: statePath(data.accounts.patient) });
await blockTrackers(context);
const page: Page = await context.newPage();
const dashboard = await new PatientDashboardPage(fixturesFor(page)).openAndWaitForProfiles();
const p = data.secondProfile;
if (await dashboard.profileCard(p.fullName).count()) log(`profile «${p.fullName}» exists`);
else {
  await dashboard.startAddProfile();
  await dashboard.fillProfile(p);
  const { status } = await dashboard.submitProfile();
  if (status >= 300) throw new Error(`create profile answered ${status}`);
  log(`profile «${p.fullName}» created (${status})`);
}

// 4. Insurance on the second profile
const detail = await dashboard.openProfile(p.fullName);
const ins = data.insurance;
if (await detail.dialog.getByText(ins.provider, { exact: false }).count()) log(`insurance «${ins.provider}» exists`);
else {
  await detail.addInsuranceButton.click();
  const form = new InsuranceFormPage(fixturesFor(page));
  await form.dialog.waitFor();
  await form.fill(ins, await syntheticCardJpeg(browser, 'depan', ins.memberName, ins.memberNo), await syntheticCardJpeg(browser, 'belakang', ins.memberName, ins.memberNo));
  const status = await form.save();
  if (status >= 300) throw new Error(`create insurance answered ${status}`);
  log(`insurance «${ins.provider}» created (${status})`);
}
await context.close();
await browser.close();
