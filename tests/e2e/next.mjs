// What's next (Sam, 29 Dec 2026: «say the user me or student finishes chapter the end screen will prompt them to continue with another related
// exercise»), once per interface language (en, ja, ms, each learning another language):
//   the results of an episode have one main button, to a related exercise, with Home still there; pressing it opens the exercise
//   what waits in Redo my mistakes comes first once the role-play is done; an episode left half-way shows Continue
//   the way back to Kata-Kata stays on the results and goes away on leaving; while a class lesson is open nothing is pushed
// Usage: npm run build && node tests/e2e/next.mjs

import { createRequire } from 'node:module';
import { spawn } from 'node:child_process';

const { chromium, devices } = createRequire(import.meta.url)('playwright');
const PORT = 4193;
const URL_ = `http://localhost:${PORT}/`;
const server = spawn(process.execPath, ['node_modules/vite/bin/vite.js', 'preview', '--port', String(PORT), '--strictPort'], { stdio: 'pipe' });
await new Promise((resolve, reject) => {
  server.stdout.on('data', (d) => String(d).includes(String(PORT)) && resolve());
  server.on('exit', (code) => reject(new Error(`preview exited ${code}`)));
  setTimeout(() => reject(new Error('preview did not start')), 20000);
});

const failures = [];
const check = (cond, msg) => {
  console.log(`  ${cond ? '✓' : '✗'} ${msg}`);
  if (!cond) failures.push(msg);
};
const NOW = Date.now();
const DAY = 86_400_000;

/** Read or write sections of the learner's profile in IndexedDB. */
const db = (page, put = null) =>
  page.evaluate(
    (patch) =>
      new Promise((resolve, reject) => {
        const open = indexedDB.open('hanashishou');
        open.onerror = () => reject(open.error);
        open.onsuccess = () => {
          const tx = open.result.transaction('profile', 'readwrite');
          const store = tx.objectStore('profile');
          const out = {};
          if (patch) for (const [k, v] of Object.entries(patch)) store.put(v, k);
          store.openCursor().onsuccess = (e) => {
            const c = e.target.result;
            if (c) ((out[c.key] = c.value), c.continue());
          };
          tx.oncomplete = () => (open.result.close(), resolve(out));
          tx.onerror = () => reject(tx.error);
        };
      }),
    put,
  );

function voices() {
  window.SpeechSynthesisUtterance = class { constructor(text) { this.text = text; } };
  const voice = { voiceURI: 'fake', name: 'Fake', lang: 'en-GB', localService: true, default: true };
  Object.defineProperty(window, 'speechSynthesis', { configurable: true, value: { getVoices: () => [voice], speaking: false, pending: false, cancel() {}, addEventListener() {}, removeEventListener() {}, speak() {} } });
}

const result = (target, extra = {}) => ({ id: 'r1', target, packId: 'daily-life', episodeId: 'mamak_order', at: NOW, sessionBand: 2, overallBand: 2, provisional: false, signalCount: 9, stretched: false, endedEarly: false, samples: [], nextStep: { features: [] }, ...extra });

async function run(browser, ui, target) {
  console.log(`interface ${ui}, learning ${target}`);
  const context = await browser.newContext({ serviceWorkers: 'block', ...devices['iPhone 13'] });
  await context.addInitScript(voices);
  const page = await context.newPage();
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  const settings = { uiLang: ui, supportLang: ui === 'ja' ? 'ja' : 'ms', targetLang: target, firstRunDone: true, audio: 'on', startBand: 2 };
  const open = async (hash, put) => {
    await page.goto(`${URL_}#/`);
    await page.locator('.screen').first().waitFor({ timeout: 10000 });
    await db(page, { settings, levels: { [target]: { band: 2, recent: [], sinceChange: 0 } }, ...put });
    await page.reload(); // the app reads the profile once, and forgets what was done in the visit
    await page.locator('.screen').first().waitFor({ timeout: 10000 });
    await page.evaluate((h) => (location.hash = h), hash);
  };
  const card = page.getByTestId('next-card');
  const kind = () => card.getAttribute('data-kind');
  const here = () => page.evaluate(() => location.hash);
  const onEndScreen = async (where) => {
    await card.waitFor({ timeout: 10000 });
    check((await page.locator('.screen .btn.primary').count()) === 1, `[${ui}] ${where}: one main button`);
    check(!/next\.|undefined|\{\w+\}/.test(await card.innerText()), `[${ui}] ${where}: every text is there («${(await page.getByTestId('next-go').innerText()).trim()}»)`);
    check(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), `[${ui}] ${where}: nothing is wider than the phone`);
  };

  // An episode just finished: its role-play, then (with the role-play done) what waits in Redo, then the rest of the chapter.
  await open('#/results/r1', { history: [result(target)], mistakes: [], focus: { units: {}, drafts: {} } });
  await onEndScreen('results');
  check((await kind()) === 'roleplay', `[${ui}] straight after an episode: its role-play`);
  check(await page.locator('.results a[href="#/"]').first().isVisible(), `[${ui}] Home is still there`);
  const to = await page.getByTestId('next-go').getAttribute('href');
  await page.getByTestId('next-go').click();
  check((await here()) === to && to === '#/roleplay/daily-life/mamak_order', `[${ui}] the button opens it`);

  const mistake = { id: 'm1', kind: 'focus', target, focusPack: target === 'en' ? 'tenses' : `${target}-aspect`, unitId: 'x', at: NOW - DAY, concept: 'x:y', missed: ['x'] };
  const spoken = { units: {}, drafts: {}, roleplays: { [`${target}:daily-life/mamak_order`]: { aid: 'full', times: 1, at: NOW } } };
  await open('#/results/r1', { history: [result(target)], mistakes: [mistake], focus: spoken });
  await card.waitFor({ timeout: 10000 });
  check((await kind()) === 'redo', `[${ui}] then what went wrong (${await kind()})`);

  // Left half-way: Continue is the main button.
  await open('#/results/r1', { history: [result(target, { endedEarly: true })], mistakes: [], save: { target, packId: 'daily-life', episodeId: 'mamak_order', sceneIndex: 0, inkState: '{}', session: {}, notes: [] } });
  await page.locator('.results').waitFor();
  await page.waitForTimeout(500);
  check((await card.count()) === 0 && (await page.locator('.actions .btn.primary').count()) === 1, `[${ui}] an episode left half-way has its Continue and nothing else pushed`);
  await db(page, { save: null });

  // From a chapter of Kata-Kata: the way back stays on the results.
  await open('#/play/daily-life/mamak_order?from=katakata&back=%23%2Fsedia%2F4', { history: [result(target)], mistakes: [] });
  const chip = page.getByTestId('return-chip');
  await chip.waitFor({ timeout: 10000 });
  await page.evaluate(() => (location.hash = '#/results/r1'));
  await page.locator('.results').waitFor();
  await page.waitForTimeout(300);
  check(await chip.isVisible(), `[${ui}] the way back to Kata-Kata stays on the results`);
  await page.evaluate(() => (location.hash = '#/games'));
  await chip.waitFor({ state: 'hidden', timeout: 5000 });

  // A class lesson: the teacher sets the pace.
  await open('#/', { history: [result(target)], mistakes: [] });
  await page.evaluate(() => sessionStorage.setItem('hanashishou.classLesson', JSON.stringify({ id: 'daily-life/eating-out/1', stage: 1, done: [0], since: Date.now() })));
  await page.evaluate(() => (location.hash = '#/results/r1'));
  await page.locator('.results').waitFor();
  await page.waitForTimeout(500);
  check((await card.count()) === 0, `[${ui}] while a class lesson is open nothing is pushed`);

  check(!errors.length, `[${ui}] no page errors (${errors.join(' | ')})`);
  await context.close();
}

const browser = await chromium.launch();
try {
  for (const [ui, target] of [['en', 'ms'], ['ja', 'en'], ['ms', 'ja']]) await run(browser, ui, target);
} finally {
  await browser.close();
  server.kill();
}
if (failures.length) {
  console.error(`\n${failures.length} failed:\n${failures.map((f) => ' - ' + f).join('\n')}`);
  process.exit(1);
}
console.log('next e2e: all passed');
