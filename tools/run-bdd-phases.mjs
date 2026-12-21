// Runs the Hermina Web regression in phases with the saved patient session prepared once (npm run bdd:auth).
//   node tools/run-bdd-phases.mjs          full run: main set (parallel), then the sign-in phase (one at a time)
//   node tools/run-bdd-phases.mjs --smoke  smoke = P1 (the 16 Smoke TCs): main P1, then the P1 sign-in scenarios
// Why this order: the sign-in phase (@sign-in-form, @account-create) signs the patient in and out through the form;
// running it beside the main set could end the session the main set shares. The exit code is the first failing phase's.
import { spawn } from 'node:child_process';
import { mkdirSync, writeFileSync } from 'node:fs';

const npm = process.platform === 'win32' ? 'npm.cmd' : 'npm';
const npx = process.platform === 'win32' ? 'npx.cmd' : 'npx';
const env = { ...process.env, NODE_OPTIONS: `${process.env.NODE_OPTIONS ?? ''} --import tsx`.trim(), BDD_PLAIN: '1' };
const smoke = process.argv.includes('--smoke') || process.argv.includes('--p1');
const reportKind = smoke ? 'smoke' : 'regression';

function run(command, args) {
  return new Promise((resolve) => {
    const child = spawn(command, args, { stdio: 'inherit', env });
    child.once('error', () => resolve(1));
    child.once('close', (code) => resolve(code ?? 1));
  });
}
const cucumber = (profile) => run(npx, ['cucumber-js', '--profile', profile]);
const timed = async (label, promise) => {
  const started = Date.now();
  const code = await promise;
  console.log(`[phase] ${label}: exit ${code}, ${Math.round((Date.now() - started) / 1000)} s`);
  return code;
};

mkdirSync(`reports/hermina-web-${reportKind}/cucumber`, { recursive: true });
writeFileSync('reports/.last-run-kind', `${reportKind}\n`, { mode: 0o600 });
const auth = await timed('sessions', run(npm, ['run', 'bdd:auth']));
if (auth !== 0) {
  process.exitCode = auth;
} else {
  const main = await timed(smoke ? 'smoke main' : 'main', cucumber(smoke ? 'p1' : 'default'));
  const signIn = await timed(smoke ? 'smoke sign-in' : 'sign-in', cucumber(smoke ? 'p1signin' : 'signin'));
  process.exitCode = main || signIn;
}
