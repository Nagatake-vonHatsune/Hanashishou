// An update caught halfway: a file that comes back «not found», and a wrong copy kept on the phone. The app must open with its
// styles by itself in both cases (23 Dec 2026: a phone kept the page itself in place of the style sheet).
// Usage: npm run build && node tests/e2e/half-update.mjs

import { createRequire } from 'node:module';
import { spawn } from 'node:child_process';

const { chromium, devices } = createRequire(import.meta.url)('playwright');
const PORT = 4193;
const URL = `http://localhost:${PORT}/`;
const server = spawn(process.execPath, ['node_modules/vite/bin/vite.js', 'preview', '--port', String(PORT), '--strictPort'], { stdio: 'pipe' });
await new Promise((resolve, reject) => {
  server.stdout.on('data', (d) => String(d).includes(String(PORT)) && resolve());
  server.on('exit', (code) => reject(new Error(`preview exited ${code}`)));
  setTimeout(() => reject(new Error('preview did not start')), 20000);
});

const check = (ok, what) => {
  if (!ok) throw new Error(`✗ ${what}`);
  console.log(`✓ ${what}`);
};
/** The style sheet is in place: the page's text is not in the browser's own serif. */
const styled = (page) => page.waitForFunction(() => document.querySelector('#app *') && !/^("?Times|serif)/.test(getComputedStyle(document.body).fontFamily) && [...document.styleSheets].some((s) => s.href && s.cssRules.length > 100), null, { timeout: 20000 });
const device = { ...devices['iPhone 13'], defaultBrowserType: undefined };

const browser = await chromium.launch();
let failed = false;
try {
  // 1. The first two tries get a «not found».
  const late = await browser.newContext({ ...device, serviceWorkers: 'block' });
  const page = await late.newPage();
  let misses = 0;
  await page.route('**/assets/index-*.css', (r) => (misses++ < 2 ? r.fulfill({ status: 404, body: 'not found' }) : r.continue()));
  await page.goto(URL).catch(() => {});
  await styled(page);
  check(misses >= 3, `a style sheet that is not found is asked for again until it is there (${misses} requests)`);
  await late.close();

  // 2. The kept copy of the style sheet is the page itself.
  const kept = await browser.newContext(device);
  const p2 = await kept.newPage();
  p2.on('console', (m) => m.type() === 'error' && console.log('  page:', m.text()));
  await p2.goto(URL);
  await p2.evaluate(() => navigator.serviceWorker.ready);
  await p2.reload();
  await p2.waitForFunction(() => !!navigator.serviceWorker.controller);
  const spoilt = await p2.evaluate(async () => {
    const href = document.querySelector('link[rel=stylesheet]').href;
    let n = 0;
    for (const name of await caches.keys()) {
      const c = await caches.open(name);
      if (!(await c.match(href))) continue;
      await c.put(href, new Response('<!doctype html><title>x</title>', { headers: { 'Content-Type': 'text/html' } }));
      n++;
    }
    return n;
  });
  check(spoilt === 1, 'the style sheet is kept for offline use, once');
  await p2.reload().catch(() => {});
  await styled(p2);
  check(true, 'a wrong copy kept on the phone is dropped and fetched again');
  await kept.close();
} catch (e) {
  failed = true;
  console.error(e);
} finally {
  await browser.close();
  server.kill();
}
process.exit(failed ? 1 : 0);
