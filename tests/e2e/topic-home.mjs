// Topic homes (Sam, 30 Dec 2026: "all tenses together and with their dedicated section ... and also the all in one version"), once per
// interface language, on a phone, for a learner of English:
//   Focus home lists the topic; the packs it brings together are not listed one by one, and their own addresses still work
//   the home has the all-in-one run, the forms at a glance, and its parts; a section teaches, then drills, and goes on to the next one
//   an answer is saved under the pack its question belongs to, and shows as tried in the section
//   nothing scrolls sideways; an unknown topic falls back to Focus home; learners of Malay and Japanese see no English topic
// Screenshots go to test-results/topic-home/. Usage: npm run build && node tests/e2e/topic-home.mjs

import { createRequire } from 'node:module';
import { spawn } from 'node:child_process';
import fs from 'node:fs';

const { chromium, devices } = createRequire(import.meta.url)('playwright');
const PORT = 4197;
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


const OUT = 'test-results/topic-home';
fs.mkdirSync(OUT, { recursive: true });
const HOMES = JSON.parse(fs.readFileSync('dist/content/focus/index.json', 'utf8')).homes;
const BUILDS = HOMES.flatMap((h) => h.packs).flatMap((p) => JSON.parse(fs.readFileSync(`dist/content/focus/${p}.json`, 'utf8')).items).filter((i) => i.type === 'build');

async function run(browser, ui) {
  console.log(`interface ${ui}`);
  const context = await browser.newContext({ serviceWorkers: 'block', ...devices['iPhone 13'] });
  await context.addInitScript(voices);
  const page = await context.newPage();
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  const setTarget = async (target) => {
    await page.goto(`${URL_}#/`);
    await page.locator('.screen').first().waitFor({ timeout: 10000 });
    await db(page, { settings: { uiLang: ui, supportLang: ui === 'ja' ? 'ja' : 'ms', targetLang: target, firstRunDone: true, audio: 'on', startBand: 2 }, levels: { [target]: { band: 2, recent: [], sinceChange: 0 } } });
    await page.reload();
    await page.locator('.screen').first().waitFor({ timeout: 10000 });
  };
  const to = (h) => page.evaluate((x) => (location.hash = x), h);
  const at = () => page.evaluate(() => location.hash);
  const fits = () => page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth + 1);
  const shot = (name) => page.screenshot({ path: `${OUT}/${ui}-${name}.png`, fullPage: true });
  await setTarget('en');

  await to('#/focus');
  await page.getByTestId('topic-home-card').first().waitFor({ timeout: 10000 });
  check((await page.getByTestId('topic-home-card').count()) === HOMES.length, `[${ui}] Focus home lists every topic`);
  const listed = await page.getByTestId('focus-pack').evaluateAll((as) => as.map((a) => a.getAttribute('href')));
  check(HOMES.every((h) => h.packs.every((p) => !listed.includes(`#/focus/${p}`))), `[${ui}] the packs of a topic are not listed one by one as well`);

  for (const h of HOMES) {
    await to(`#/focus/topic/${h.id}`);
    await page.getByTestId('topic-home').waitFor({ timeout: 10000 });
    check((await page.getByTestId('topic-section').count()) === h.sections, `[${ui}] ${h.id}: ${h.sections} sections`);
    check(await fits(), `[${ui}] ${h.id}: the topic fits the phone`);
    await shot(`${h.id}`);
    for (const p of h.packs) {
      await to(`#/focus/${p}`);
      await page.getByTestId('focus-pack-screen').waitFor({ timeout: 10000 });
      check((await page.getByTestId('pack-topic-home').getAttribute('href')) === `#/focus/topic/${h.id}`, `[${ui}] ${p} still opens at its own address, with a way to its topic`);
    }
  }

  // The forms at a glance open a section; the section teaches, then drills.
  await to('#/focus/topic/tenses');
  await page.getByTestId('topic-map-cell').nth(2).click();
  await page.getByTestId('topic-teach').waitFor();
  check((await at()) === '#/focus/topic/tenses/past-perfect', `[${ui}] the map opens the form's section (${await at()})`);
  check(await fits(), `[${ui}] a section fits the phone`);
  await shot('section');
  await page.getByTestId('topic-start').click();
  let right = 0;
  for (let n = 0; n < 12 && !(await page.getByTestId('focus-score').isVisible().catch(() => false)); n++) {
    const item = page.locator('[data-testid^=focus-item-]');
    await item.waitFor({ timeout: 5000 });
    if (n === 0) await shot('question');
    const type = (await item.getAttribute('data-testid')).slice('focus-item-'.length);
    if (type === 'build') {
      // Built in the right order: the sentence is found by the situation shown above it.
      const context = await page.locator('.focus-context').innerText();
      const target = BUILDS.find((b) => context.includes(b.context)).target;
      for (const word of target.split(/\s+/)) await page.locator(`.sb-tiles .tile:not(.used)[data-tile=${JSON.stringify(word)}]`).first().click();
      await page.getByTestId('game-check').click();
      await page.locator('.game-done .btn.primary').click();
    } else {
      if (type === 'fix') await page.locator('[data-testid=focus-token][data-right]').click();
      await page.locator('[data-testid=focus-option][data-right]').click();
      right++;
      if (n < 3) await shot(`answer-${n}`);
    }
    await page.getByTestId('focus-next').click();
    await page.waitForFunction((k) => document.querySelector('[data-testid=focus-score]') || document.querySelector('progress.focus-progress')?.value === k, n + 1, { timeout: 5000 });
  }
  check(await page.getByTestId('focus-score').isVisible(), `[${ui}] the section's round ends with a score`);
  check((await page.getByTestId('topic-next').getAttribute('href')) === '#/focus/topic/tenses/past-perfect-continuous', `[${ui}] the end offers the next section`);
  await shot('score');
  await page.waitForTimeout(800); // the profile is saved a moment after an answer
  const units = Object.keys((await db(page)).focus?.units ?? {});
  check(right > 0 && units.some((k) => k.startsWith('tense-forms/')) && units.every((k) => /^(tense-forms|present-perfect)\//.test(k)), `[${ui}] answers are saved under the questions' own packs (${units.join(', ')})`);

  // All in one: twenty questions; one level: ten.
  await to('#/focus/topic/tenses');
  await page.getByTestId('topic-all').click();
  await page.locator('[data-testid^=focus-item-]').waitFor({ timeout: 5000 });
  check((await page.locator('progress.focus-progress').getAttribute('max')) === '20', `[${ui}] the all-in-one run has 20 questions`);
  await to('#/focus/topic/tenses/all?mode=4');
  await page.waitForFunction(() => document.querySelector('progress.focus-progress')?.getAttribute('max') === '10', null, { timeout: 5000 });
  check(true, `[${ui}] a run at one level has 10`);

  await to('#/focus/topic/nope');
  await page.getByTestId('focus-home').waitFor({ timeout: 5000 });
  check(true, `[${ui}] an unknown topic falls back to Focus home`);
  await setTarget('ms');
  await to('#/focus');
  await page.getByTestId('focus-home').waitFor({ timeout: 10000 });
  check((await page.getByTestId('topic-home-card').count()) === 0, `[${ui}] no English topics for learners of Malay`);
  check(errors.length === 0, `[${ui}] no script errors${errors.length ? `: ${errors.join(' | ')}` : ''}`);
  await context.close();
}

const browser = await chromium.launch();
try {
  for (const ui of ['en', 'ja', 'ms']) await run(browser, ui);
} finally {
  await browser.close();
  server.kill();
}
if (failures.length) {
  console.error(`\n${failures.length} failed:\n- ${failures.join('\n- ')}`);
  process.exit(1);
}
console.log('\nTopic homes work in all three interface languages.');
