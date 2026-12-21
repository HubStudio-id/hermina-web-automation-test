// Base for every page object. Page objects hold locators and actions only — no assertions.
import type { Locator, Page } from 'playwright';

export type App = { open(url: string): Promise<void>; screenshot(): Promise<Buffer> };
export type ResponseInfo = { url: string; status: number; headers: Record<string, string>; json(): Promise<any>; text(): Promise<string> };
export type Browser = {
  waitForResponse(pattern: RegExp | string | ((r: any) => boolean), options?: { timeout?: number }): Promise<ResponseInfo>;
  waitForURL(url: RegExp | string, options?: { timeout?: number }): Promise<void>;
  evaluate<R, A = unknown>(fn: (arg: A) => R | Promise<R>, arg?: A): Promise<R>;
  locator(selector: string): Locator;
  url(): Promise<string>;
};
export type Fixtures = { app: App; screen: Page; browser: Browser };

/** API path patterns the pages wait on (host comes from urls.api; only the path matters here). */
export const API = {
  doctors: /\/api\/v1\/public\/doctors(\?|$)/,
  doctor: /\/api\/v1\/public\/doctors\/[^/?]+(\?|$)/,
  hospitals: /\/api\/v1\/public\/hospitals(\?|$)/,
  articles: /\/api\/v1\/public\/articles(\?|$)/,
  companies: /\/api\/v1\/public\/companies(\?|$)/,
  appointments: /\/api\/v1\/appointments(\?|$)/,
  enrollmentVerify: /\/ehc\/enrollments\/verify/,
  signIn: /\/api\/auth\/login(\?|$)/,
  signUp: /\/api\/v1\/auth(\?|$)/,
};

/** Ant Design selectors live only here; page objects use roles/labels or ANT.*. */
export const ANT = {
  openDropdown: '.ant-select-dropdown:not(.ant-select-dropdown-hidden)',
  virtualHolder: '.ant-select-dropdown:not(.ant-select-dropdown-hidden) .rc-virtual-list-holder',
  option: '.ant-select-item-option',
  notification: '.ant-notification-notice',
};

export abstract class BasePage {
  constructor(protected readonly f: Fixtures) {}

  protected get screen() { return this.f.screen; }
  protected get app() { return this.f.app; }
  protected get browser() { return this.f.browser; }

  protected async openUrl(url: string): Promise<this> {
    await this.app.open(url);
    return this;
  }

  heading(name: string | RegExp) { return this.screen.getByRole('heading', { name, exact: typeof name === 'string' }); }
  text(value: string | RegExp, exact = typeof value === 'string') { return this.screen.getByText(value, { exact }); }
  button(name: string | RegExp) { return this.screen.getByRole('button', { name }); }
  link(name: string | RegExp) { return this.screen.getByRole('link', { name }); }
  get header() { return this.screen.locator('header').first(); }
  get footer() { return this.screen.locator('footer').first(); }
  /** Toasts (sonner / react-hot-toast style) shown by the site. */
  /** Ant Design notification (top of the page), used e.g. by Tanya Dokter after «Kirim». */
  get notification() { return this.screen.locator(ANT.notification).first(); }
  get toast() { return this.screen.locator('[data-sonner-toast], [role="status"], .Toastify__toast').first(); }
  get dialog() { return this.screen.getByRole('dialog').first(); }

  /** The clickable wrapper of an Ant select (its search input is covered by the selected-value span). */
  selectWrapper(inner: Locator) { return inner.locator('xpath=ancestor-or-self::div[contains(concat(" ", @class, " "), " ant-select ")][1]'); }

  /** Picks `name` from an open read-only Ant select with a virtual list: scrolls the list from the top in small steps
   *  (two animation frames after each, so the virtual list re-renders) until the option exists. */
  async pickFromVirtualList(name: string | RegExp): Promise<void> {
    const dropdown = this.screen.locator(ANT.openDropdown).last();
    await dropdown.waitFor();
    const option = dropdown.locator(ANT.option).filter({ hasText: typeof name === 'string' ? new RegExp(`^\\s*${name.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\s*$`) : name });
    const holder = this.screen.locator(ANT.virtualHolder).last();
    if (!(await holder.count())) { await option.first().click(); return; }
    await holder.evaluate((el) => { el.scrollTop = 0; });
    for (let step = 0; step < 200 && !(await option.count()); step++) {
      const atEnd = await holder.evaluate(async (el) => {
        el.scrollTop += 160;
        await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
        return el.scrollTop + el.clientHeight >= el.scrollHeight - 2;
      });
      if (atEnd && !(await option.count())) break;
    }
    await option.first().click();
  }

  /** Forms protected by reCAPTCHA Enterprise (login, register, feedback, Tanya Dokter) ignore a submit until the
   *  script is ready; wait for it instead of clicking into nothing. */
  async waitForRecaptcha(): Promise<void> {
    await this.screen.waitForFunction(() => Boolean((window as any).grecaptcha?.enterprise?.execute), undefined, { timeout: 30_000 });
  }
}
