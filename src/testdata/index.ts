// Loads src/testdata/test-data.json once. Steps and page objects import `data` instead of hard-coding names or inputs.
import { readFileSync } from 'node:fs';
import { join } from 'node:path';

export const data = JSON.parse(readFileSync(join(process.cwd(), 'src/testdata/test-data.json'), 'utf8'));

/** Site and API base URLs, read when used (.env loads before the first step). The API base lives only here. */
export const urls = {
  get web() { return process.env.BASE_URL ?? 'https://next.herminahospitals.com'; },
  get api() { return process.env.API_URL ?? 'https://api.herminahospital.com/api/v1'; },
  /** Absolute URL of an Indonesian (or English) page path, e.g. page('/doctors'). */
  page(path: string, lang: 'id' | 'en' = 'id') { return `${this.web}/${lang}${path}`; },
};

/** Account for a role handle, from .env (QA_USER_<ROLE> / QA_PASS_<ROLE>). Values are never printed. */
export function account(role: string): { username: string; password: string } {
  const key = role.toUpperCase().replace(/-/g, '_');
  return { username: process.env[`QA_USER_${key}`] ?? '', password: process.env[`QA_PASS_${key}`] ?? '' };
}
