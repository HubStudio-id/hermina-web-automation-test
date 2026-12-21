// Saved Playwright storage state per account (.auth/<role>.json, dir 700, files 600). A state is reused while the
// signed-in dashboard still opens (the __h_* session cookies last 14 days); only stale or missing states sign in again.
// HEADED=1 opens a visible browser for the sign-in, so a person can finish a reCAPTCHA challenge if one ever appears;
// e-mail and password are still filled from .env (nobody types the password).
import { existsSync, readFileSync, mkdirSync, chmodSync } from 'node:fs';
import type { Browser } from 'playwright';
import { account, urls } from '../testdata';
import { LoginPage } from '../pages';
import { fixturesFor } from './adapter';
import { reserveSignIns } from './sign-in-ledger';
import { blockTrackers } from './trackers';

export const statePath = (role: string) => `.auth/${role}.json`;
const DASHBOARD_HEADING = 'Hermina Pasien Dashboard';

/** True when the saved state still opens the patient dashboard (not redirected to /login). */
export async function isStateValid(browser: Browser, role: string): Promise<boolean> {
  if (!existsSync(statePath(role))) return false;
  const context = await browser.newContext({ storageState: statePath(role) });
  await blockTrackers(context);
  try {
    const page = await context.newPage();
    await page.goto(urls.page('/profile'), { waitUntil: 'domcontentloaded' });
    const dashboard = page.getByText(DASHBOARD_HEADING, { exact: true });
    const login = page.getByRole('heading', { name: 'Masuk ke Akun Anda', exact: true });
    await dashboard.or(login).first().waitFor({ timeout: 30_000 });
    return await dashboard.isVisible();
  } catch {
    return false;
  } finally {
    await context.close();
  }
}

/** Signs in through /id/login (paced by the ledger) and saves the storage state. Returns the sign-in API status. */
export async function signInAndSave(browser: Browser, role: string): Promise<number> {
  await reserveSignIns(1, role);
  const context = await browser.newContext();
  await blockTrackers(context);
  await context.addInitScript(() => { try { localStorage.setItem('has_completed_onboarding', 'true'); } catch {} });
  try {
    const page = await context.newPage();
    const status = await new LoginPage(fixturesFor(page)).signInAs(account(role));
    if (status === 200) {
      mkdirSync('.auth', { recursive: true, mode: 0o700 });
      await context.storageState({ path: statePath(role) });
      chmodSync(statePath(role), 0o600);
    }
    return status;
  } finally {
    await context.close();
  }
}

export function savedState(role: string) {
  return JSON.parse(readFileSync(statePath(role), 'utf8'));
}
