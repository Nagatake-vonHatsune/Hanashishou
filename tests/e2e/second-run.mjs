// The second run through what was learnt (Sam, 24 Dec 2026: «new game plus»), once per interface language (en, ja, ms):
//   a Kata-Kata file with Malay, English and Japanese words fills the three decks, with their review dates; brought in twice, nothing doubles
//   the results of a finished scene offer «Play again, one level up»: the scene opens at the band above, and Continue keeps it
//   the game room links the ideas that wait to Kata-Kata's one list, with everything after the #
// Usage: npm run build && node tests/e2e/second-run.mjs

import { createRequire } from 'node:module';
import { spawn } from 'node:child_process';

const { chromium, devices } = createRequire(import.meta.url)('playwright');
const PORT = 4191;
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
const srs = (reps, interval) => ({ ease: 2.5, interval, reps, due: NOW + interval * DAY, lapses: 0 });
const FILE = {
  app: 'katakata', kind: 'katakata-word-library', version: 1, student: 'Aiko', exportedAt: new Date(NOW).toISOString(), uiLang: 'en', suggestedBand: 1,
  words: [{ word: 'pejabat pos', srs: srs(3, 15) }, { word: 'sama-sama', srs: srs(2, 6) }],
  courses: { en: [{ word: 'knock', srs: srs(3, 15) }, { word: 'good night', srs: srs(1, 1) }], ja: [{ word: '到着', srs: srs(3, 15) }] },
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

async function run(browser, ui) {
  console.log(`interface language: ${ui}`);
  const context = await browser.newContext({ serviceWorkers: 'block', ...devices['iPhone 13'] });
  await context.addInitScript(voices);
  const page = await context.newPage();
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await page.goto(`${URL_}#/katakata?ui=${ui}`);
  await page.getByTestId('katakata-pick').waitFor({ timeout: 10000 });
  await db(page, { settings: { uiLang: ui, supportLang: ui === 'ja' ? 'ja' : 'en', targetLang: ui === 'ja' ? 'ms' : 'en', firstRunDone: true, audio: 'on', startBand: 2 } });
  await page.reload();

  // ---- words of three languages ----
  const bring = async () => {
    await page.getByTestId('katakata-pick').waitFor({ timeout: 10000 });
    await page.getByTestId('katakata-file').setInputFiles({ name: 'katakata-words.json', mimeType: 'application/json', buffer: Buffer.from(JSON.stringify(FILE)) });
    await page.getByTestId('katakata-preview').waitFor({ timeout: 10000 });
  };
  await bring();
  for (const l of ['ms', 'en', 'ja']) check(/1/.test(await page.getByTestId(`katakata-add-${l}`).innerText()), `[${ui}] the preview has a line for ${l}`);
  check(!/katakata\.|\{\w+\}/.test(await page.getByTestId('katakata-preview').innerText()), `[${ui}] every text of the preview is there`);
  await page.getByTestId('katakata-confirm').click();
  await page.getByTestId('katakata-done').waitFor();
  await page.waitForTimeout(400);
  let p = await db(page);
  check(Object.keys(p.vocab).sort().join() === ['ja:到着', 'knock', 'ms:pejabat pos'].sort().join(), `[${ui}] each word is in the deck of its language (${Object.keys(p.vocab).join(', ')})`);
  check(Object.values(p.vocab).every((e) => e.srs.interval === 15), `[${ui}] the review dates came with them`);
  check(p.settings.targetLang === (ui === 'ja' ? 'ms' : 'en'), `[${ui}] the language being learnt stays, as the file has words for it`);
  await page.goto(`${URL_}#/`);
  await page.reload();
  await page.evaluate(() => (location.hash = '#/katakata'));
  await bring();
  await page.getByTestId('katakata-confirm').click();
  await page.waitForTimeout(400);
  check(Object.keys((await db(page)).vocab).length === 3, `[${ui}] brought in twice, no word doubles`);

  // ---- one level up, and the one list ----
  await db(page, {
    settings: { ...p.settings, targetLang: 'en', supportLang: ui === 'ja' ? 'ja' : 'ms' },
    levels: { en: { band: 2, recent: [], sinceChange: 0 } },
    history: [{ id: 'r1', target: 'en', packId: 'daily-life', episodeId: 'mamak_order', at: NOW, sessionBand: 2, overallBand: 2, provisional: false, signalCount: 9, stretched: false, endedEarly: false, samples: [], nextStep: { features: [] } }],
    mistakes: [
      { id: 'm1', kind: 'focus', target: 'en', focusPack: 'tenses', unitId: 'x', at: NOW - DAY, concept: 'tenses:pp_ps', missed: ['tenses/x'] },
      { id: 'm2', kind: 'focus', target: 'ms', focusPack: 'ms-change', unitId: 'y', at: NOW - DAY, concept: 'ms-change:pairs', missed: ['ms-change/y'] },
      { id: 'm3', kind: 'exam', target: 'en', setId: 's', questionId: 'q', at: NOW - DAY, concept: 'exam:inference', missed: ['q'] },
    ],
  });
  await page.goto(`${URL_}#/results/r1`);
  await page.reload();
  await page.getByTestId('results-up').waitFor({ timeout: 10000 });
  await page.getByTestId('results-up').click();
  await page.getByTestId('play-up').waitFor({ timeout: 10000 });
  check((await page.evaluate(() => location.hash)).endsWith('?up=1'), `[${ui}] «one level up» opens the same scene`);
  const upName = await page.getByTestId('play-up').innerText();
  await page.waitForTimeout(400);
  p = await db(page);
  check(p.save?.up === true && p.levels.en.band === 2, `[${ui}] the saved place knows it, and the learner's level is not changed (${upName.trim()})`);
  await page.evaluate(() => (location.hash = '#/play/daily-life/mamak_order?resume=1'));
  await page.waitForTimeout(600);
  check((await page.getByTestId('play-up').innerText()) === upName, `[${ui}] Continue keeps the level`);
  await page.evaluate(() => (location.hash = '#/play/daily-life/mamak_order'));
  await page.waitForTimeout(600);
  check((await page.getByTestId('play-up').count()) === 0, `[${ui}] «Play again» is at the learner's own level`);

  await page.evaluate(() => (location.hash = '#/games'));
  const link = page.getByTestId('one-list');
  await link.waitFor({ timeout: 10000 });
  check((await link.getAttribute('href')) === 'https://katakata.vonhatsune.workers.dev/#/semak?hs=en.tenses.pp_ps,ms.ms-change.pairs&more=1', `[${ui}] the link names the ideas that wait (${await link.getAttribute('href')})`);
  check(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), `[${ui}] nothing is wider than the phone`);
  check(!errors.length, `[${ui}] no page errors (${errors.join(' | ')})`);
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
  console.error(`\n${failures.length} failed:\n${failures.map((f) => ' - ' + f).join('\n')}`);
  process.exit(1);
}
console.log('second-run e2e: all passed');
