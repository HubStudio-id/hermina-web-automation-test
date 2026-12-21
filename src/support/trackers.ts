// Analytics and ad pixels are blocked in every test context, so regression runs never add page views, conversions or
// RUM events to Hermina's marketing and APM data. reCAPTCHA (google.com/recaptcha, gstatic) is NOT blocked: sign-in,
// register, feedback and Tanya Dokter need its token.
import type { BrowserContext } from 'playwright';

const TRACKERS = /(googletagmanager|google-analytics|analytics\.google|doubleclick|googleadservices|facebook\.(net|com)\/tr|connect\.facebook|tiktok(w)?\.(com|us)|clarity\.ms|hotjar|apm\.herminahospitals\.com)/;

export async function blockTrackers(context: BrowserContext) {
  await context.route((url) => TRACKERS.test(url.href), (route) => route.abort());
}
