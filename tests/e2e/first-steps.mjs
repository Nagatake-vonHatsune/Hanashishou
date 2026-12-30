// First steps for Japanese and Malay learners (22 Dec 2026), end to end on top of the built app: the kana shelves and a set's
// chart, words and a whole practice round; a Japanese beginner chapter with readings over the kanji through every step to its
// links; the readings switch; Malay's list of Kata-Kata chapters. Screenshots with SHOTS_DIR.
// Usage: npm run build && node tests/e2e/first-steps.mjs
import { createRequire } from 'node:module';
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';

const { chromium } = createRequire(import.meta.url)('playwright');
const PORT = 4186;
const URL = `http://localhost:${PORT}/`;
const SHOTS = process.env.SHOTS_DIR;
if (SHOTS) fs.mkdirSync(SHOTS, { recursive: true });

const server = spawn(process.execPath, ['node_modules/vite/bin/vite.js', 'preview', '--port', String(PORT), '--strictPort'], { stdio: 'pipe' });
await new Promise((resolve, reject) => {
  server.stdout.on('data', (d) => String(d).includes(String(PORT)) && resolve());
  server.on('exit', (code) => reject(new Error(`preview exited ${code}`)));
  setTimeout(() => reject(new Error('preview did not start')), 20000);
});

function initScript() {
  window.__said = [];
  window.SpeechSynthesisUtterance = class { constructor(text) { this.text = text; } };
  const voice = { voiceURI: 'fake', name: 'Fake', lang: 'ja-JP', localService: true, default: true };
  Object.defineProperty(window, 'speechSynthesis', {
    configurable: true,
    value: { getVoices: () => [voice], speaking: false, pending: false, cancel() {}, addEventListener() {}, removeEventListener() {}, speak(u) { window.__said.push(u.text); } },
  });
}

const failures = [];
const check = (cond, msg) => {
  if (!cond) {
    failures.push(msg);
    console.log(`  ✗ ${msg}`);
  } else console.log(`  ✓ ${msg}`);
};
const vis = (loc) => loc.isVisible().catch(() => false);

const browser = await chromium.launch();
try {
  const context = await browser.newContext({ serviceWorkers: 'block', viewport: { width: 390, height: 844 } });
  await context.addInitScript(initScript);
  const page = await context.newPage();
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  const shot = async (name) => SHOTS && page.screenshot({ path: path.join(SHOTS, `${name}.png`), fullPage: true });
  const go = (h) => page.evaluate((x) => (location.hash = x), h);
  const learn = async (n) => {
    await go('#/settings');
    await page.locator('[data-option=targetLang] button').nth(n).click();
  };
  await page.goto(URL);
  await page.getByTestId('comfort').waitFor({ timeout: 8000 });
  for (let i = 0; i < 8 && (await vis(page.getByTestId('comfort'))); i++) await page.getByTestId('comfort-next').click();
  await page.getByTestId('onboarding-done').click();
  await page.getByTestId('home-all').click();
  await page.getByTestId('start-first').waitFor();

  // ---------- Japanese: kana
  await learn(1);
  await go('#/');
  await page.getByTestId('home-primer').click();
  await page.getByTestId('kana-shelves').waitFor({ timeout: 8000 });
  const sets = await page.getByTestId('kana-set').count();
  check(sets >= 18, `First steps lists the kana and kanji sets (${sets})`);
  check((await page.getByTestId('primer-chapter').count()) === 10, 'and ten beginner chapters');
  await shot('fs-ja-home');
  for (const id of ['h1', 'k2', 'j2']) {
    await go('#/primer');
    await page.locator(`[data-testid=kana-set][data-id=${id}]`).click();
    await page.getByTestId('kana-chart').waitFor();
    await page.locator('.kana-cell:not([disabled])').first().click();
    check((await page.evaluate(() => window.__said.length)) > 0, `[${id}] tapping a character says it`);
    await shot(`fs-kana-${id}-chart`);
    await page.getByTestId('kana-romaji').click();
    check(!(await vis(page.locator('.kana-sound').first())), `[${id}] the readings can be hidden`);
    await page.getByTestId('kana-start').click();
    const asks = new Set();
    let given = 0;
    for (let n = 0; n < 14 && !(await vis(page.getByTestId('kana-score'))); n++) {
      const ask = page.getByTestId('kana-ask');
      await ask.waitFor();
      const kind = await ask.getAttribute('data-ask');
      if (!asks.has(kind)) await shot(`fs-kana-${id}-ask-${kind}`);
      asks.add(kind);
      given += await page.locator('[data-testid=kana-ask] ruby').count();
      if (kind === 'sound') await page.getByTestId('kana-listen').click();
      // The first question is missed on purpose: the miss shows what was picked, then the right one is taken.
      if (n === 0) {
        await page.locator('[data-testid=kana-option]:not([data-right])').first().click();
        check(await vis(page.locator('.quiz-feedback.miss')), `[${id}] a wrong pick says what it was`);
      }
      await page.locator('[data-testid=kana-option][data-right]').click();
      if (n === 0) await shot(`fs-kana-${id}-answer`);
      await page.getByTestId('focus-next').click();
    }
    await page.getByTestId('kana-score').waitFor();
    check(given === 0, `[${id}] no question gives the reading away over the kanji`);
    check(asks.size >= 3, `[${id}] a round asks in ${asks.size} ways (${[...asks].join(', ')})`);
    check(await vis(page.getByTestId('kana-missed-again')), `[${id}] and offers the missed one again`);
    await shot(`fs-kana-${id}-score`);
  }
  await page.getByTestId('kana-missed-again').click();
  await page.getByTestId('kana-ask').waitFor();

  // ---------- Japanese: a beginner chapter
  await go('#/primer/ja-food');
  await page.getByTestId('primer-phrases').waitFor();
  check((await page.locator('.primer-phrases ruby').count()) > 5, 'phrases show readings over the kanji');
  await shot('fs-ja-food-phrases');
  await page.getByTestId('primer-next').click();
  await page.getByTestId('primer-pattern').first().waitFor();
  await shot('fs-ja-food-pattern');
  await page.getByTestId('primer-next').click();
  await page.getByTestId('primer-dialogue').waitFor();
  await shot('fs-ja-food-dialogue');
  await page.getByTestId('primer-next').click();
  const types = new Set();
  for (let n = 0; n < 14 && !(await vis(page.getByTestId('primer-score'))); n++) {
    const item = page.locator('[data-testid^=primer-task-]');
    await item.waitFor({ timeout: 3000 });
    const type = (await item.getAttribute('data-testid')).slice('primer-task-'.length);
    if (type === 'build') {
      if (!types.has(type)) await shot('fs-ja-food-build');
      for (let k = 0; k < 4 && !(await vis(page.locator('.game-done'))); k++) {
        if (await vis(page.getByTestId('game-show'))) { await page.getByTestId('game-show').click(); break; }
        while ((await page.locator('.sb-slot').count()) && (await page.locator('.sb-tiles .tile:not(.used)').count())) await page.locator('.sb-tiles .tile:not(.used)').first().click();
        await page.getByTestId('game-check').click();
      }
      await page.locator('.game-done .btn.primary').click();
    } else if (type === 'say') {
      check((await page.locator('[data-testid=focus-say-text] mark').count()) === 1, 'say it: the word to watch is marked');
      await shot('fs-ja-food-say');
      await page.getByTestId('focus-say-rate').first().click();
    } else {
      await page.locator('[data-testid=focus-option][data-right]').click();
      if (!types.has(type)) await shot(`fs-ja-food-${type}`);
    }
    types.add(type);
    await page.getByTestId('focus-next').click();
  }
  check(types.size >= 4, `practice has ${types.size} kinds of task`);
  await page.getByTestId('primer-next').click();
  await page.getByTestId('primer-talk-rate').first().click();
  await page.getByTestId('primer-models').waitFor();
  await page.getByTestId('primer-next').click();
  const episode = page.getByTestId('primer-next-episode').first();
  await episode.waitFor();
  check((await episode.getAttribute('href')) === '#/play/daily-life/mamak_order', 'the chapter leads to the ramen shop');
  const focusLink = await page.getByTestId('primer-next-focus').getAttribute('href');
  check(/^#\/focus\/ja-/.test(focusLink), `and to a Japanese Focus pack (${focusLink})`);
  await shot('fs-ja-food-next');
  await page.getByTestId('primer-next-focus').click();
  await page.locator('[data-testid^=focus-item-]').waitFor({ timeout: 10000 });
  check(true, 'which opens');
  // Readings follow the furigana setting.
  await go('#/settings');
  await page.locator('[data-option=furigana] button').nth(2).click();
  await go('#/primer/ja-food');
  await page.getByTestId('primer-phrases').waitFor();
  check((await page.locator('.primer-phrases ruby').count()) === 0, 'with furigana off there are no readings');

  // ---------- Japanese: the trouble-spot shelf, and a sounds round (hear and pick, say it)
  await go('#/focus');
  await page.getByTestId('pack-group-trouble').waitFor();
  check((await page.locator('[data-testid=pack-group-trouble] [data-testid=focus-pack]').count()) === 15, 'Focus lists fifteen Japanese trouble spots');
  check(!(await vis(page.getByTestId('focus-silap'))), 'without the links meant for Malay learners');
  await shot('fs-ja-focus');
  for (const [id, want] of [['ja-pairs', ['choose', 'fix', 'build']], ['ja-sounds', ['listen', 'say']]]) {
    const seen = new Set();
    for (let round = 0; round < 6 && seen.size < want.length; round++) {
      await go('#/focus');
      await page.getByTestId('focus-home').waitFor();
      await go(`#/focus/${id}?mode=2`);
      const item = page.locator('[data-testid^=focus-item-]');
      await item.waitFor({ timeout: 10000 });
      const type = (await item.getAttribute('data-testid')).replace('focus-item-', '');
      if (want.includes(type) && !seen.has(type)) await shot(`fs-${id}-${type}`);
      seen.add(type);
    }
    check([...seen].every((x) => want.includes(x)) && seen.size > 0, `[${id}] a round opens (${[...seen].join(', ')})`);
  }

  // ---------- Malay: the beginner course is Kata-Kata
  await learn(2);
  await go('#/focus');
  await page.getByTestId('pack-group-trouble').waitFor();
  check((await page.locator('[data-testid=pack-group-trouble] [data-testid=focus-pack]').count()) === 9, 'Focus lists nine Malay trouble spots');
  const silap = page.locator('[data-testid=focus-silap] a');
  check((await silap.count()) === 11 && (await silap.first().getAttribute('href')) === 'https://katakata.vonhatsune.workers.dev/#/silap/ms/salam', 'and links to the eleven beginner ones in Kata-Kata');
  await shot('fs-ms-focus');
  await go('#/primer');
  await page.getByTestId('primer-katakata').waitFor();
  const kk = page.getByTestId('primer-katakata-chapter');
  check((await kk.count()) === 18 && (await kk.first().getAttribute('href')) === 'https://katakata.vonhatsune.workers.dev/#/sedia/1', 'Malay beginners get links to the 18 Kata-Kata chapters');
  await shot('fs-ms-home');
  await go('#/kana/h1');
  await page.getByTestId('kana-none').waitFor();
  check(true, 'a kana link opened by a Malay learner explains itself');
  const wide = await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1);
  check(wide, 'nothing is wider than the phone');
  check(errors.length === 0, `no page errors (${errors.join(' | ')})`);
} finally {
  await browser.close();
  server.kill();
}
if (failures.length) {
  console.log(`\n${failures.length} failed`);
  process.exit(1);
}
console.log('\nfirst steps: all passed');
