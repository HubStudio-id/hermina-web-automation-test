// Annotated evidence: one screenshot per checked Expected Result.
//
// Every Then/And step (Cucumber «Outcome» step) ends with a viewport screenshot that carries
//   - a verdict banner (PASS green / FAIL red) with the check number and the step text,
//   - a box around each element the step checked (expect(locator) or a locator read such as allInnerTexts()),
//     labelled with the text that locator looks for,
//   - a devtools-style «Network» panel at the bottom with the API responses the step waited for.
// A step that changes the screen after checking (closes a dropdown, opens a detail, loops over chips) calls
// `await evidence(this, …)` at the moment the check holds; the automatic end-of-step shot is then skipped unless the
// step fails afterwards. A failing Given/When step also gets a FAIL shot.
import type { BrowserContext, Locator, Page, Request } from 'playwright';
import type { RegressionWorld } from './world';

type Shot = { label?: string; verdict?: 'PASS' | 'FAIL'; highlight?: Locator[]; page?: Page; note?: string; rows?: string[] };
type Net = { method: string; path: string; status: number };

const tracked = new Map<string, Locator>();
let stepRows: string[] = [];
const network: Net[] = [];
let explicitThisStep = false;
const MAX_BOXES = 10;

/** Called from the expect wrapper and the patched locator reads: remember what the step looked at. */
export function track(actual: unknown) {
  const locator = actual as Locator;
  if (!locator || typeof locator.evaluateAll !== 'function' || typeof locator.page !== 'function') return;
  tracked.set(String(locator), locator);
}

export function trackResponse(response: { url(): string; status(): number; request(): { method(): string } }) {
  try {
    const url = new URL(response.url());
    network.push({ method: response.request().method(), path: `${url.pathname}${url.search}`.slice(0, 110), status: response.status() });
  } catch { /* not a URL we can show */ }
}

/** Before each step. The Network list is kept until a shot shows it: the API a When step called belongs on the
 *  Then step's shot. */
/** Values a step checked that have no place on screen (API status, sitemap URLs, page titles): shown in a
 *  «Data checked» panel on the step's shot. */
export function checkedData(rows: string[]) {
  stepRows.push(...rows);
}

export function resetStep() {
  tracked.clear();
  stepRows = [];
  explicitThisStep = false;
}

export function resetScenario() {
  resetStep();
  network.length = 0;
}

export const tookExplicitShot = () => explicitThisStep;

// ── Settle: a shot is taken only once the page shows its data ───────────────────────────────────────────────
// The site renders Ant Design spinners/skeletons while its API calls run, and images fade in after. Before each
// shot: no site API call in flight for 400 ms, no visible spinner/skeleton, images on screen decoded, fonts ready.
// Capped at SETTLE_MS so a page that keeps polling never blocks the run; the shot then says it was still loading.
const SETTLE_MS = Number(process.env.BDD_SETTLE_MS ?? 10_000);
const QUIET_MS = 400;
const inflight = new WeakMap<Page, Set<Request>>();
const lastActivity = new WeakMap<Page, number>();
const SITE = /herminahospitals?\.com/;
// request.frame() throws for a popup's first navigation (issued before its frame exists): such a request is skipped.
const pageOf = (request: Request) => { try { return request.frame().page(); } catch { return undefined; } };

/** Called once per scenario context: counts the site's fetch/XHR/document requests per page. */
export function watchNetwork(context: BrowserContext) {
  const set = (page: Page) => { let s = inflight.get(page); if (!s) { s = new Set(); inflight.set(page, s); } return s; };
  const done = (request: Request) => {
    const page = pageOf(request);
    if (page && inflight.get(page)?.delete(request)) lastActivity.set(page, Date.now());
  };
  context.on('request', (request) => {
    if (!['fetch', 'xhr', 'document'].includes(request.resourceType()) || !SITE.test(request.url())) return;
    const page = pageOf(request);
    if (!page) return;
    set(page).add(request);
    lastActivity.set(page, Date.now());
  });
  context.on('requestfinished', done);
  context.on('requestfailed', done);
}

/** Waits until the page looks loaded. Returns false if it was still loading after SETTLE_MS. */
export async function settle(page: Page, timeout = SETTLE_MS) {
  const until = Date.now() + timeout;
  await page.waitForLoadState('domcontentloaded', { timeout }).catch(() => undefined);
  while (Date.now() < until) {
    const busy = inflight.get(page)?.size ?? 0;
    const quietFor = Date.now() - (lastActivity.get(page) ?? 0);
    if (busy === 0 && quietFor >= QUIET_MS) {
      const ready = await page.evaluate(async () => {
        const vh = window.innerHeight;
        const shown = (el: Element) => {
          const r = el.getBoundingClientRect();
          const st = getComputedStyle(el);
          return r.width > 0 && r.height > 0 && r.bottom > 0 && r.top < vh && st.visibility !== 'hidden' && st.opacity !== '0';
        };
        const loaders = [...document.querySelectorAll('.ant-spin-spinning, .ant-skeleton-active, [aria-busy="true"], [class*="animate-pulse"]')]
          .filter((el) => !el.closest('#__qa_evidence') && shown(el));
        if (loaders.length) return false;
        const images = [...document.images].filter((img) => img.loading !== 'lazy' || shown(img)).filter(shown);
        if (images.some((img) => !img.complete)) return false;
        await document.fonts?.ready;
        // Two frames so the last render after the data arrived is painted.
        await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(() => r(null))));
        return true;
      }).catch(() => true);
      if (ready) return true;
    }
    await new Promise((r) => setTimeout(r, 150));
  }
  return false;
}

/** Text a locator looks for, e.g. getByRole('option', { name: 'Dewi Lestari' }) → «Dewi Lestari». */
function labelOf(locator: Locator) {
  const text = String(locator);
  const quoted = [...text.matchAll(/'((?:[^'\\]|\\.)*)'|(\/(?:[^/\\]|\\.)+\/[a-z]*)/g)].map((m) => m[1] ?? m[2]).filter(Boolean);
  const last = quoted.reverse().find((q) => !/^(main|body|div|a|button|option|heading|dialog)$/.test(q) && !q.startsWith('.') && !q.startsWith('['));
  return (last ?? 'checked').replace(/\\(.)/g, '$1').slice(0, 48);
}

type Rect = { x: number; y: number; w: number; h: number; text: string };

async function boxesFor(page: Page, locators: Locator[]) {
  const viewport = page.viewportSize() ?? { width: 1366, height: 800 };
  const read = async (locator: Locator) => locator.evaluateAll((els) => els.slice(0, 8).map((el) => {
    const r = el.getBoundingClientRect();
    const text = ((el as HTMLElement).innerText ?? el.textContent ?? '').trim().split('\n')[0].slice(0, 40);
    return { x: r.x, y: r.y, w: r.width, h: r.height, text };
  })).catch(() => [] as Rect[]);
  const own = locators.filter((l) => { try { return l.page() === page; } catch { return false; } });
  let rects = await Promise.all(own.map(read));
  const sized = (r: Rect) => r.w > 0 && r.h > 0;
  // A box over most of the screen is a container read (main.innerText()), not evidence: left out.
  const small = (r: Rect) => r.w * r.h < viewport.width * viewport.height * 0.5;
  const inView = (r: Rect) => sized(r) && small(r) && r.y + r.h > 0 && r.y < viewport.height;
  // The element checked last is what the verdict is about (on a FAIL, the one that broke): if it is off screen,
  // bring it into view once (e.g. «&nbsp;» in a card further down).
  const lastIndex = [...rects.keys()].reverse().find((i) => rects[i].some((r) => sized(r) && small(r)));
  if (lastIndex !== undefined && !rects[lastIndex].some(inView)) {
    await own[lastIndex].first().evaluate((el) => el.scrollIntoView({ block: 'center', behavior: 'instant' as ScrollBehavior })).catch(() => undefined);
    rects = await Promise.all(own.map(read));
  }
  const all = own.flatMap((locator, i) => {
    const label = labelOf(locator);
    return rects[i].filter(inView).map((r) => ({ x: r.x, y: r.y, w: r.w, h: r.h, label: label === 'checked' ? (r.text || 'checked') : label }));
  });
  // A box that holds another checked box (the card around its button, the dropdown around its options) is drawn
  // dashed and without a label, so it frames the context without hiding the inner labels.
  const contains = (a: typeof all[0], b: typeof all[0]) => a !== b && a.x <= b.x + 1 && a.y <= b.y + 1 && a.x + a.w >= b.x + b.w - 1 && a.y + a.h >= b.y + b.h - 1 && a.w * a.h > b.w * b.h;
  const unique = all.filter((b, i) => all.findIndex((o) => Math.abs(o.x - b.x) < 1 && Math.abs(o.y - b.y) < 1 && Math.abs(o.w - b.w) < 1 && Math.abs(o.h - b.h) < 1) === i);
  return unique.map((b) => ({ ...b, frame: unique.some((o) => contains(b, o)) })).slice(0, MAX_BOXES);
}

async function shoot(world: RegressionWorld, title: string, shot: Shot) {
  const page = shot.page ?? world.page;
  if (!page || page.isClosed()) return;
  const verdict = shot.verdict ?? 'PASS';
  const settled = page.url() === 'about:blank' ? true : await settle(page);
  const boxes = await boxesFor(page, shot.highlight ?? [...tracked.values()]);
  const net = network.slice(-4);
  const blank = page.url() === 'about:blank';
  const rows = (shot.rows ?? stepRows).slice(0, blank ? 30 : 8);
  const loadingNote = settled ? undefined : `page still loading after ${SETTLE_MS / 1000} s (spinner, skeleton or API call still open)`;
  const note = [shot.note, loadingNote].filter(Boolean).join(' · ') || undefined;
  const drawn = await page.evaluate(({ title, verdict, boxes, net, note, rows }) => {
    const color = verdict === 'PASS' ? '#16a34a' : '#dc2626';
    const root = document.createElement('div');
    root.id = '__qa_evidence';
    root.style.cssText = 'position:fixed;inset:0;z-index:2147483647;pointer-events:none;font:600 13px/1.35 system-ui,-apple-system,Segoe UI,Roboto,sans-serif';
    for (const b of boxes) {
      const box = document.createElement('div');
      const pad = b.frame ? 6 : 3;
      box.style.cssText = `position:fixed;left:${b.x - pad}px;top:${b.y - pad}px;width:${b.w + pad * 2}px;height:${b.h + pad * 2}px;border:${b.frame ? `2px dashed ${color}` : `3px solid ${color}`};border-radius:5px;box-sizing:border-box`;
      root.append(box);
      if (b.frame) continue;
      // Label on the box's top-right corner: titles and values are left-aligned, so the label rarely covers them.
      const tag = document.createElement('div');
      tag.textContent = b.label;
      const above = b.y > 26;
      tag.style.cssText = `position:fixed;right:${Math.max(0, window.innerWidth - (b.x + b.w + 3))}px;top:${above ? b.y - 25 : b.y + b.h + 4}px;background:${color};color:#fff;padding:2px 7px;border-radius:3px;font-size:12px;white-space:nowrap;max-width:420px;overflow:hidden;text-overflow:ellipsis`;
      root.append(tag);
    }
    // No named helper in here: tsx wraps named functions in __name(), which the browser does not have.
    const dataHeight = rows.length ? 26 + rows.length * 20 : 0;
    const panelHeight = (net.length ? 26 + net.length * 20 : 0) + dataHeight;
    if (rows.length) {
      const data = document.createElement('div');
      data.style.cssText = `position:fixed;left:0;right:0;bottom:${panelHeight - dataHeight}px;height:${dataHeight}px;background:#1e1e1e;color:#d4d4d4;font:12px/20px ui-monospace,Menlo,Consolas,monospace;padding:3px 12px;box-sizing:border-box;border-top:1px solid #444;overflow:hidden`;
      data.innerHTML = '<div style="color:#dcdcaa;font-weight:700">Data checked</div>' + rows.map((r) => `<div style="white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${r.replace(/&/g, '&amp;').replace(/</g, '&lt;')}</div>`).join('');
      root.append(data);
    }
    if (net.length) {
      const panel = document.createElement('div');
      panel.style.cssText = `position:fixed;left:0;right:0;bottom:0;height:${panelHeight - dataHeight}px;background:#1e1e1e;color:#d4d4d4;font:12px/20px ui-monospace,Menlo,Consolas,monospace;padding:3px 12px;box-sizing:border-box;border-top:1px solid #444`;
      panel.innerHTML = '<div style="color:#9cdcfe;font-weight:700">Network</div>' + net.map((n) => {
        const ok = n.status < 400 ? '#4ec9b0' : '#f48771';
        return `<div><span style="color:${ok};display:inline-block;width:42px">${n.status}</span><span style="display:inline-block;width:58px">${n.method}</span>${n.path.replace(/</g, '&lt;')}</div>`;
      }).join('');
      root.append(panel);
    }
    // Verdict banner at the top, unless a checked element sits there: then just above the Network panel.
    const bannerHeight = note ? 54 : 34;
    const topBusy = boxes.some((b) => b.y < bannerHeight + 6);
    const banner = document.createElement('div');
    banner.style.cssText = `position:fixed;left:0;right:0;${topBusy ? `bottom:${panelHeight}px` : 'top:0'};height:${bannerHeight}px;background:rgba(17,24,39,.88);color:#fff;display:flex;align-items:center;gap:10px;padding:0 12px;box-sizing:border-box`;
    banner.innerHTML = `<span style="background:${color};padding:3px 10px;border-radius:3px;font-weight:800">${verdict}</span><span style="min-width:0;display:flex;flex-direction:column"><span style="white-space:nowrap;overflow:hidden;text-overflow:ellipsis"></span><span style="white-space:nowrap;overflow:hidden;text-overflow:ellipsis;font-weight:500;color:#fca5a5"></span></span>`;
    const lines = (banner.lastChild as HTMLElement).children;
    (lines[0] as HTMLElement).textContent = title;
    (lines[1] as HTMLElement).textContent = note ?? '';
    root.append(banner);
    document.documentElement.append(root);
    return true;
  }, { title, verdict, boxes, net, note, rows }).catch(() => false);
  const png = await page.screenshot({ fullPage: false }).catch(() => undefined);
  if (drawn) await page.evaluate(() => document.getElementById('__qa_evidence')?.remove()).catch(() => undefined);
  network.length = 0;
  if (png) world.attach(png, { mediaType: 'image/png', fileName: `${title.replace(/[\\/:*?"<>|]/g, ' ').slice(0, 150)}.png` });
}

/** Explicit shot from inside a step, at the moment its check holds. */
export async function evidence(world: RegressionWorld, shot: Shot = {}) {
  explicitThisStep = true;
  world.evidenceCount += 1;
  const step = world.currentStepText ?? '';
  const title = `Check ${world.evidenceCount} · ${shot.verdict ?? 'PASS'} · ${shot.label ? `${shot.label} — ` : ''}${step}`;
  await shoot(world, title, shot);
}

/** Automatic shot at the end of a step (AfterStep). */
export async function stepShot(world: RegressionWorld, verdict: 'PASS' | 'FAIL', prefix = 'Check', error?: string) {
  if (prefix === 'Check') world.evidenceCount += 1;
  const n = prefix === 'Check' ? ` ${world.evidenceCount}` : '';
  await shoot(world, `${prefix}${n} · ${verdict} · ${world.currentStepText ?? ''}`, { verdict, note: error ? failureNote(error) : undefined });
}

/** «Error: profile «Dewi Lestari» in «Pilih Pasien» · Expected value: "Dewi Lestari" · Received array: [...]» */
function failureNote(message: string) {
  const lines = message.replace(/\u001b\[[0-9;]*m/g, '').split('\n').map((l) => l.trim()).filter(Boolean);
  const keep = lines.filter((l) => !/^at |^Call log|^- |^={3,}/.test(l)).slice(0, 4);
  return keep.join(' · ').slice(0, 300);
}
