// Helpers shared by step files (no step definitions here).
import type { RegressionWorld } from './world';
import { fixturesFor } from './adapter';

/** Date `days` from today in Asia/Jakarta as YYYY-MM-DD. */
export function jakartaDate(days = 0): string {
  return new Date(Date.now() + days * 86_400_000).toLocaleDateString('sv-SE', { timeZone: 'Asia/Jakarta' });
}

const ID_DAYS = ['Minggu', 'Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu'];
const ID_MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'];
const EN_MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];

export function indonesianDay(iso: string): string { return ID_DAYS[new Date(`${iso}T12:00:00+07:00`).getUTCDay()]; }
/** «18 December 2026» as the booking dialogs write it. */
export function englishLongDate(iso: string): string { const [y, m, d] = iso.split('-').map(Number); return `${d} ${EN_MONTHS[m - 1]} ${y}`; }

/** «14 Des - 20 Des 2026»: Sunday-to-Saturday week of today (Asia/Jakarta), as the doctor profile writes it. */
export function currentWeekRange(): string {
  const today = new Date(`${jakartaDate()}T12:00:00+07:00`);
  const start = new Date(today.getTime() - ((today.getUTCDay() + 6) % 7) * 86_400_000); // the site starts the week on Monday
  const end = new Date(start.getTime() + 6 * 86_400_000);
  const f = (d: Date) => `${String(d.getUTCDate()).padStart(2, '0')} ${ID_MONTHS[d.getUTCMonth()]}`;
  return `${f(start)} - ${f(end)} ${end.getUTCFullYear()}`;
}

/** Minutes since midnight of «HH:MM». */
export const minutes = (hhmm: string) => { const [h, m] = hhmm.split(':').map(Number); return h * 60 + m; };

/** Parses a schedule row «Rabu 08:00 - 17:00 18:00 - 21:00» into [start, end] minute ranges. */
export function scheduleRanges(row: string): [number, number][] {
  return [...row.matchAll(/(\d{2}:\d{2})\s*-\s*(\d{2}:\d{2})/g)].map((m) => [minutes(m[1]), minutes(m[2])]);
}

/** Opens a second page in the scenario's context (for new-tab or side checks). */
export async function sidePage(world: RegressionWorld) {
  const page = await world.context.newPage();
  return { page, f: fixturesFor(page) };
}

export const escapeRegExp = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
