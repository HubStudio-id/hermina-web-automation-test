// Per-scenario state: one Playwright context (with the scenario's saved session), its page, the page-object fixtures,
// and the records the scenario created that After hooks remove.
import { World, setWorldConstructor, setDefaultTimeout, type IWorldOptions } from '@cucumber/cucumber';
import type { BrowserContext, Page } from 'playwright';
import { type Fixtures } from './adapter';

setDefaultTimeout(120_000);

export class RegressionWorld extends World {
  context!: BrowserContext;
  page!: Page;
  f!: Fixtures;
  stash: Record<string, any> = {};
  tracing = false;
  /** Annotated evidence (support/evidence.ts): checks shot so far, and the step running now. */
  evidenceCount = 0;
  failShot = false;
  currentStepText?: string;
  cleanup: { profileNames: string[]; appointmentIds: string[]; registeredAccount?: { email: string; password: string } } = { profileNames: [], appointmentIds: [] };

  constructor(options: IWorldOptions) {
    super(options);
  }
}

setWorldConstructor(RegressionWorld);
