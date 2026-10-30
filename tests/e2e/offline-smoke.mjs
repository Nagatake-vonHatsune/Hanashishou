// Offline smoke test: build output served locally; first visit online installs the service worker, then the
// browser goes offline (airplane mode) and the whole Grab episode is played through to the Evaluator.
// Usage: npm run build && npm run test:e2e        (screenshots in test-results/)

import { createRequire } from 'node:module';
import { spawn } from 'node:child_process';
import fs from 'node:fs';

const { chromium, devices } = createRequire(import.meta.url)('playwright');
const PORT = 4179;
const URL = `http://localhost:${PORT}/`;
fs.mkdirSync('test-results', { recursive: true });

const server = spawn(process.execPath, ['node_modules/vite/bin/vite.js', 'preview', '--port', String(PORT), '--strictPort'], { stdio: 'pipe' });
await new Promise((resolve, reject) => {
  server.stdout.on('data', (d) => String(d).includes(String(PORT)) && resolve());
  server.on('exit', (code) => reject(new Error(`preview exited ${code}`)));
  setTimeout(() => reject(new Error('preview did not start')), 20000);
});

const browser = await chromium.launch();
let failed = false;
let page;
try {
  const context = await browser.newContext({ ...devices['iPhone 13'], defaultBrowserType: undefined });
  page = await context.newPage();
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));

  // 1. First visit online: install the service worker and wait until it controls the page.
  await page.goto(URL);
  await page.evaluate(() => navigator.serviceWorker.ready);
  await page.reload();
  await page.waitForFunction(() => !!navigator.serviceWorker.controller);
  await page.screenshot({ path: 'test-results/01-onboarding.png' });

  // 2. Airplane mode.
  await context.setOffline(true);
  const online = [];
  page.on('requestfailed', (r) => online.push(r.url()));
  await page.reload();
  await page.getByTestId('onboarding-done').click();
  await page.screenshot({ path: 'test-results/02-home.png' });
  await page.getByTestId('start-first').click();

  // 3. Play the episode: always take the first available option; wrong options are once-only, so loops resolve.
  let shots = 0;
  let tileTry = 0;
  for (let i = 0; i < 300; i++) {
    if (await page.getByTestId('evaluator').isVisible().catch(() => false)) break;
    const tryClick = async (sel) => {
      const el = page.locator(sel).first();
      if (await el.isVisible().catch(() => false)) {
        await el.click();
        return true;
      }
      return false;
    };
    if (await tryClick('[data-testid=continue]')) continue;
    if (await tryClick('[data-testid=rate]')) continue;
    if (await tryClick('[data-testid=next-scene]')) continue;
    if (await tryClick('[data-testid=finish]')) break;
    if (await page.locator('.choice').first().isVisible().catch(() => false)) {
      if (shots++ < 3) await page.screenshot({ path: `test-results/03-choices-${shots}.png` });
      await page.locator('.choice').first().click();
      continue;
    }
    const tiles = page.locator('.tile:not(.used)');
    if (await tiles.count()) {
      if (shots < 4) {
        shots = 4;
        await page.screenshot({ path: 'test-results/04-minigame.png' });
      }
      await tiles.nth(tileTry++ % (await tiles.count())).click({ timeout: 3000 });
      await page.waitForTimeout(30);
      continue;
    }
    if (await tryClick('.game-done .btn.primary')) continue;
    await page.waitForTimeout(100);
  }
  await page.getByTestId('evaluator').waitFor({ timeout: 5000 });
  await page.screenshot({ path: 'test-results/05-evaluator.png', fullPage: true });
  const text = await page.getByTestId('evaluator').innerText();
  for (const expected of ['This session', 'Your overall level', "can't hear you", 'Sentences at your level', 'Next step']) {
    if (!text.toLowerCase().includes(expected.toLowerCase())) throw new Error(`Evaluator is missing "${expected}"`);
  }
  if (errors.length) throw new Error(`Page errors: ${errors.join('; ')}`);
  console.log('✓ Offline smoke test passed: onboarding → Grab pickup (3 scenes) → Evaluator, all in airplane mode.');
  if (online.length) console.log(`  (${online.length} request(s) failed offline: ${[...new Set(online)].join(', ')})`);
} catch (e) {
  failed = true;
  console.error('✗ Offline smoke test failed:', e.message);
  await page?.screenshot({ path: 'test-results/failure.png', fullPage: true }).catch(() => {});
} finally {
  await browser.close();
  server.kill();
}
process.exit(failed ? 1 : 0);
