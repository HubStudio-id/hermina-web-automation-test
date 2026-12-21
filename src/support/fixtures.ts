// Before/After clean-up per tag (registered in hooks.ts). Every handler is idempotent: it brings the account back to
// the baseline whatever the scenario left behind, so the write path runs on every run (house rule 8).
import type { RegressionWorld } from './world';
import { AppointmentsPage, DoctorProfilePage, LoginPage, PatientDashboardPage } from '../pages';
import { data } from '../testdata';
import { reserveSignIns } from './sign-in-ledger';
import { isFavorite, LIKE_API } from '../steps/web/doctors.steps';

type Handler = { before?: (world: RegressionWorld, tags: string[]) => Promise<void>; after?: (world: RegressionWorld, tags: string[]) => Promise<void> };

/** The profile each case adds (REG-PP-03 and PP-04 run in parallel on one account, so each owns its own name). */
const PROFILE_BY_CASE: Record<string, string> = { '@REG-PP-03': data.newProfile.fullName, '@REG-PP-04': data.insuranceProfile.fullName };

/** Cancels every upcoming booking with the QA doctor (REG-JT-04 books one each run; a failed run may leave it). */
async function cancelQaBookings(w: RegressionWorld) {
  const page = new AppointmentsPage(w.f);
  await page.open('upcoming');
  for (let i = 0; i < 10; i++) {
    const card = page.bookingCard(data.doctor.name);
    if (!(await card.count())) return;
    const status = await page.cancel(card, data.doctor.cancelReason);
    if (status >= 300) throw new Error(`clean-up: cancel booking answered ${status}`);
    await page.open('upcoming');
  }
}

/** Deletes the profile this case adds (and any it recorded), if it is on the account. */
async function deleteCreatedProfiles(w: RegressionWorld, tags: string[]) {
  const dash = new PatientDashboardPage(w.f);
  await dash.openAndWaitForProfiles();
  await dash.profileCard(data.secondProfile.fullName).waitFor(); // list rendered: the reserved profile is always there
  const own = tags.map((t) => PROFILE_BY_CASE[t]).filter(Boolean);
  for (const name of new Set([...own, ...w.cleanup.profileNames])) {
    if (name === data.secondProfile.fullName || name === data.patient.profileName) continue; // reserved, never deleted
    if (!(await dash.profileCard(name).count())) continue;
    const status = await dash.deleteProfile(name);
    if (status >= 300) throw new Error(`clean-up: delete profile «${name}» answered ${status}`);
    await dash.openAndWaitForProfiles();
  }
}

/** The QA doctor is not a favorite (REG-DOK-05 favorites it, then un-favorites it). */
async function unfavorite(w: RegressionWorld) {
  const profile = new DoctorProfilePage(w.f);
  await profile.open(data.doctor.slug);
  if (!(await isFavorite(w))) return;
  await Promise.all([
    w.f.browser.waitForResponse(LIKE_API),
    profile.favoriteButton.click(),
  ]);
}

/** Deletes the account REG-AUTH-03 registered («Hapus Akun»), signing it in again when the session is gone. */
async function deleteRegisteredAccount(w: RegressionWorld) {
  const acc = w.cleanup.registeredAccount;
  if (!acc) return;
  const dash = new PatientDashboardPage(w.f);
  const signedIn = await dash.open().then(() => true, () => false);
  if (!signedIn) {
    await reserveSignIns(1, 'clean-up: delete registered account');
    const status = await new LoginPage(w.f).signInAs({ username: acc.email, password: acc.password });
    if (status !== 200) throw new Error(`clean-up: the registered account could not sign in (${status}); delete it by hand`);
    await dash.open();
  }
  const status = await dash.deleteAccount(data.register.deleteReason, acc.password);
  if (status >= 300) throw new Error(`clean-up: «Hapus Akun» answered ${status}`);
}

export const cleanupHandlers: Record<string, Handler> = {
  '@cancel-booking': { before: cancelQaBookings, after: cancelQaBookings },
  '@delete-created-profiles': { before: deleteCreatedProfiles, after: deleteCreatedProfiles },
  '@unfavorite': { before: unfavorite, after: unfavorite },
  '@delete-registered-account': { after: deleteRegisteredAccount },
};
