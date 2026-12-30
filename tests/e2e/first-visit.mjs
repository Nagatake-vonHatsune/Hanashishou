// The first visit, with nobody there to help (Sam, 30 Dec 2026). A new device goes through two short pages and into the tutorial, a short
// scene for fun or a look around, in the device's own language; Home starts short and opens up with one button; a learner who had the app
// before sees Home as it was. Screenshots go to test-results/first-visit/. Usage: npm run build && node tests/e2e/first-visit.mjs

import { createRequire } from 'node:module';
import { spawn } from 'node:child_process';
import fs from 'node:fs';

const { chromium, devices } = createRequire(import.meta.url)('playwright');
const PORT = 4193;
const URL = `http://localhost:${PORT}/`;
const OUT = 'test-results/first-visit';
fs.mkdirSync(OUT, { recursive: true });

const server = spawn(process.execPath, ['node_modules/vite/bin/vite.js', 'preview', '--port', String(PORT), '--strictPort'], { stdio: 'pipe' });
await new Promise((resolve, reject) => {
  server.stdout.on('data', (d) => String(d).includes(String(PORT)) && resolve());
  server.on('exit', (code) => reject(new Error(`preview exited ${code}`)));
  setTimeout(() => reject(new Error('preview did not start')), 20000);
});

const check = (ok, msg) => {
  if (!ok) throw new Error(`FAILED: ${msg}`);
  console.log(`  ✓ ${msg}`);
};
const db = (page, write) =>
  page.evaluate(
    (w) =>
      new Promise((resolve, reject) => {
        const req = indexedDB.open('hanashishou');
        req.onsuccess = () => {
          const tx = req.result.transaction('profile', w ? 'readwrite' : 'readonly');
          const store = tx.objectStore('profile');
          if (w) for (const [k, v] of Object.entries(w)) store.put(v, k);
          const get = store.get('settings');
          tx.oncomplete = () => resolve(get.result);
          tx.onerror = () => reject(tx.error);
        };
      }),
    write ?? null,
  );

const browser = await chromium.launch();
let failed = false;
try {
  const errors = [];
  const visitor = async (locale) => {
    const context = await browser.newContext({ ...devices['iPhone 13'], locale, serviceWorkers: 'block' });
    const page = await context.newPage();
    page.on('pageerror', (e) => errors.push(e.message));
    return page;
  };
  const pressed = (page, option) => page.locator(`[data-option=${option}] button[aria-pressed=true]`).innerText();

  for (const [ui, locale, learn, learnt] of [['ja', 'ja-JP', 'ms', 2], ['en', 'en-GB', 'en', 0], ['ms', 'ms-MY', 'ja', 1]]) {
    const page = await visitor(locale);
    const shot = (n) => page.screenshot({ path: `${OUT}/${ui}-${learn}-${n}.png`, fullPage: true });
    await page.goto(URL);
    await page.getByTestId('comfort').waitFor({ timeout: 10000 });
    check((await page.evaluate(() => document.documentElement.lang)) === ui, `[${ui}] the app opens in the device's language`);
    await shot('1-languages');
    await page.locator('[data-option=targetLang] button').nth(learnt).click();
    await page.getByTestId('comfort').waitFor();
    await page.waitForFunction((n) => document.querySelectorAll('[data-option=targetLang] button')[n]?.getAttribute('aria-pressed') === 'true', learnt);
    check((await page.locator('[data-option=supportLang]').count()) === (ui === 'en' ? 1 : 0), `[${ui}] a second language for explanations is asked in English only`);
    await page.getByTestId('comfort-next').click();
    await page.getByTestId('welcome-fun').waitFor();
    await page.getByTestId('band-picker').locator('button').first().click();
    await shot('2-start');
    await page.getByTestId('welcome-options').click();
    check((await pressed(page, 'guidance')).length > 0, `[${ui}] the options are one tap away, with the one in use marked`);
    await shot('3-options');
    await page.getByTestId('welcome-more-done').click();
    await page.getByTestId('welcome-tutorial').click();
    await page.getByTestId('tutorial-start').waitFor();
    await shot('4-tutorial');
    await page.getByTestId('tutorial-start').click();
    await page.locator('.play').waitFor();
    check(true, `[${ui}] the main button leads into the tutorial`);
    await shot('5-tutorial-scene');
    await page.evaluate(() => (location.hash = '#/'));
    await page.getByTestId('home-all').waitFor();
    check((await page.locator('.home-first .tile').count()) <= 5 && !(await page.getByTestId('home-focus').count()), `[${ui}] Home starts short`);
    await shot('6-home');
    const s = await db(page);
    check(s.uiLang === ui && s.targetLang === learn && s.supportLang !== s.targetLang, `[${ui}] languages are saved (explanations in ${s.supportLang})`);
    await page.getByTestId('home-all').click();
    await page.getByTestId('home-levelcheck').waitFor();
    check((await page.locator('.home .tile').count()) > 15, `[${ui}] «Show all activities» opens everything`);
    await page.waitForTimeout(300);
    await page.reload();
    await page.getByTestId('home-levelcheck').waitFor();
    check(!(await page.getByTestId('home-all').count()), `[${ui}] and it stays open`);
    check(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth), `[${ui}] nothing sticks out sideways`);
    await page.context().close();
  }

  // Only here for fun: two taps, and a short scene is playing. Home then offers another.
  {
    const page = await visitor('en-GB');
    await page.goto(URL);
    await page.getByTestId('comfort-next').click();
    await page.getByTestId('welcome-fun').click();
    await page.locator('.play').waitFor();
    check(/#\/play\/(?!tutorial)/.test(page.url()), `a short scene opens at once (${page.url().split('#')[1]})`);
    await page.screenshot({ path: `${OUT}/fun-scene.png` });
    await page.evaluate(() => (location.hash = '#/'));
    await page.getByTestId('home-all').waitFor();
    if (await page.getByTestId('start-first').count()) {
      const first = await page.getByTestId('start-first').getAttribute('href');
      await page.getByTestId('home-another').click();
      check((await page.getByTestId('start-first').getAttribute('href')) !== first, '«Pick another» suggests a different scene');
    }
    await page.context().close();
  }

  // Somebody who had the app before: Home is whole.
  {
    const page = await visitor('en-GB');
    await page.goto(URL);
    await page.getByTestId('comfort').waitFor();
    const s = await db(page).catch(() => undefined);
    await db(page, { settings: { ...(s ?? {}), firstRunDone: true } });
    await page.reload();
    await page.getByTestId('home-levelcheck').waitFor();
    check(!(await page.getByTestId('home-all').count()) && (await page.locator('.home .tile').count()) > 15, 'a learner from before sees every activity, as always');
    await page.context().close();
  }
  check(!errors.length, `no page errors (${errors.join(' | ')})`);
  console.log('✓ First visit: all passed');
} catch (e) {
  failed = true;
  console.error(e);
} finally {
  await browser.close();
  server.kill();
}
process.exit(failed ? 1 : 0);
