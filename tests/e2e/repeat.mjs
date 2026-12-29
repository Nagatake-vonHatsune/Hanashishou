// Practice that comes round again asks in new ways (Sam, 29 Dec 2026), once per learnt language, on a phone:
//   a grammar pack met before: "does this sentence work here?" and a dictation turn up among its own questions, and both can be finished
//   a lesson done before: the exit check asks new questions, and a reload keeps the same ones
// Usage: npm run build && node tests/e2e/repeat.mjs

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
  Object.defineProperty(window, 'speechSynthesis', { configurable: true, value: { getVoices: () => [voice], speaking: false, pending: false, cancel() {}, addEventListener() {}, removeEventListener() {}, speak(u) { window.__spoken = [...(window.__spoken ?? []), u.text]; } } });
}

const read = (f) => JSON.parse(fs.readFileSync(new URL(`../../content/focus/${f}`, import.meta.url), 'utf8'));
const CASES = [
  { target: 'en', ui: 'ja', pack: 'negation', lesson: 'softening-lesson', dir: '' },
  { target: 'ja', ui: 'en', pack: 'ja-joining', lesson: 'ja-polite-lesson', dir: 'targets/ja/' },
  { target: 'ms', ui: 'en', pack: 'ms-giving', lesson: 'ms-polite-lesson', dir: 'targets/ms/' },
];
const met = (pack, ids) => Object.fromEntries(ids.map((id, i) => [`${pack}/${id}`, { tries: 1, right: 1, last: 1000 + i, lastRight: true }]));

async function run(browser, c) {
  const tag = `[${c.target}]`;
  console.log(`learning ${c.target}`);
  const pack = read(`${c.dir}${c.pack}.json`);
  const lesson = read(`${c.dir}lessons/${c.lesson}.json`);
  const context = await browser.newContext({ serviceWorkers: 'block', ...devices['iPhone 13'] });
  await context.addInitScript(voices);
  await context.addInitScript((lang) => { window.speechSynthesis.getVoices = () => [{ voiceURI: 'fake', name: 'Fake', lang, localService: true, default: true }]; }, { en: 'en-GB', ja: 'ja-JP', ms: 'ms-MY' }[c.target]);
  const page = await context.newPage();
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await page.goto(URL_);
  await page.waitForTimeout(500);
  const own = lesson.stages.flatMap((s) => s.steps).filter((s) => s.options).map((s) => s.id);
  await db(page, {
    settings: { uiLang: c.ui, supportLang: c.ui === 'ja' ? 'ja' : 'en', targetLang: c.target, firstRunDone: true, audio: 'on', startBand: 3 },
    focus: { units: { ...met(c.pack, pack.items.map((x) => x.id)), ...met(c.lesson, own) }, drafts: {} },
  });

  // ---- a grammar pack met before: rounds until both new ways were seen and answered ----
  const seen = {};
  const spoken = async () => (await page.evaluate(() => window.__spoken ?? [])).length;
  for (let round = 0; round < 4 && !(seen.judge > 1 && seen.dictate > 0); round++) {
    await page.goto(`${URL_}#/focus/${c.pack}?mode=mix`);
    await page.reload();
    for (let i = 0; i < 10; i++) {
      const item = page.locator('[data-testid^=focus-item-]');
      await item.waitFor({ timeout: 10000 });
      const form = await item.getAttribute('data-form');
      seen[form] = (seen[form] ?? 0) + 1;
      if (form === 'judge') {
        const works = (await page.getByTestId('focus-judge').getAttribute('data-works')) === '1';
        const text = await page.getByTestId('focus-judge').innerText();
        if (/___|\[|\]/.test(text)) check(false, `${tag} the sentence to judge has no gap or bracket (${text})`);
        await page.locator('[data-testid=focus-judge-answer][data-right="1"]').click();
        if (!works) await page.locator('[data-testid=focus-option][data-right="1"]').click();
      } else if (form === 'dictate') {
        const before = await spoken();
        await page.getByTestId('focus-listen').click();
        if ((await spoken()) <= before) check(false, `${tag} the dictation is spoken`);
        if (await page.locator('.game-title').count()) check(false, `${tag} a dictation has one instruction, not two`);
        for (let k = 0; k < 40 && !(await page.locator('.game-done').count()); k++) {
          while ((await page.locator('.sb-slot').count()) && (await page.locator('.sb-tiles .tile:not(.used)').count())) await page.locator('.sb-tiles .tile:not(.used)').first().click();
          await page.getByTestId('game-check').click();
          if (await page.getByTestId('game-show').count()) await page.getByTestId('game-show').click();
        }
        await page.locator('.game-done .btn.primary').click();
      } else {
        // its own way: covered by focus-class.mjs; shown here through a wrong turn to the next item
        const type = (await item.getAttribute('data-testid')).slice('focus-item-'.length);
        if (type === 'build') {
          for (let k = 0; k < 40 && !(await page.locator('.game-done').count()); k++) {
            while ((await page.locator('.sb-slot').count()) && (await page.locator('.sb-tiles .tile:not(.used)').count())) await page.locator('.sb-tiles .tile:not(.used)').first().click();
            await page.getByTestId('game-check').click();
            if (await page.getByTestId('game-show').count()) await page.getByTestId('game-show').click();
          }
          await page.locator('.game-done .btn.primary').click();
        } else {
          if (type === 'fix') await page.locator('[data-testid=focus-token][data-right="1"]').click();
          await page.locator('[data-testid=focus-option][data-right="1"]').click();
        }
      }
      const wide = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
      if (wide > 1) check(false, `${tag} ${form}: nothing is wider than the phone (${wide}px)`);
      await page.getByTestId('focus-next').click();
    }
    await page.getByTestId('focus-score').waitFor({ timeout: 10000 });
  }
  check(seen.judge > 1 && seen.dictate > 0, `${tag} questions met before come back in new ways (${JSON.stringify(seen)})`);

  // ---- a lesson done before: another exit check, kept over a reload ----
  await page.goto(`${URL_}#/focus/lesson/${c.lesson}`);
  await page.reload();
  const exit = async () => {
    await page.getByTestId('lesson').waitFor({ timeout: 10000 });
    await page.getByTestId('lesson-stage-wrapup').click();
    await page.getByTestId('lesson-start').click();
    while (await page.getByTestId('lesson-model').count()) await page.getByTestId('lesson-next').click();
    return page.locator('[data-testid^=lesson-item-]').getAttribute('data-item');
  };
  const first = await exit();
  check(lesson.spare.some((x) => x.id === first), `${tag} the lesson again asks a new exit check (${first})`);
  await page.waitForTimeout(300);
  await page.reload();
  check((await exit()) === first, `${tag} and a reload keeps the same questions`);
  check(!errors.length, `${tag} no page errors (${errors.join(' | ')})`);
  await context.close();
}

const browser = await chromium.launch();
try {
  for (const c of CASES) await run(browser, c);
} catch (e) {
  failures.push(String(e?.stack ?? e));
  console.error(e);
} finally {
  await browser.close();
  server.kill();
}
if (failures.length) {
  console.error(`\nRepeat e2e failed: ${failures.length} check(s).`);
  process.exit(1);
}
console.log('\nRepeat e2e passed.');
