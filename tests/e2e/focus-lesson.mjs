// Lesson mode (Focus), end to end in a real browser. Short on purpose: one lesson self-paced on a phone (taps), one
// lesson teacher-led in class view (keyboard / presenter-clicker keys only), on top of the built app.
//   Solo: the five timed parts, every format (a) to (d), verdicts with levels and error types, a summary with the exit
//         check, results saved for the learner, and no wrong sentence ever read aloud.
//   Class: "Record for this learner" off by default, Next reveals then moves on through the whole lesson, Back shows a
//          done item answered, a part can be jumped to, the teacher tip shows, nothing fits wider than the screen, and
//          the learner's data is unchanged at the end.
// Usage: npm run build && node tests/e2e/focus-lesson.mjs      (SHOTS_DIR=docs/lesson-mode writes screenshots)

import { createRequire } from 'node:module';
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';

const { chromium, devices } = createRequire(import.meta.url)('playwright');
const PORT = 4181;
const URL = `http://localhost:${PORT}/`;
const SHOTS = process.env.SHOTS_DIR ?? 'test-results';
fs.mkdirSync(SHOTS, { recursive: true });

// Every wrong sentence in the lessons, so the test can prove none of them is ever spoken.
const LESSONS = path.resolve(import.meta.dirname, '../../content/focus/lessons');
const wrongTexts = new Set();
for (const f of fs.readdirSync(LESSONS).filter((x) => x.endsWith('.json'))) {
  const l = JSON.parse(fs.readFileSync(path.join(LESSONS, f), 'utf8'));
  for (const st of l.stages) for (const s of st.steps) for (const o of s.options ?? []) if (o.verdict === 'wrong') wrongTexts.add(o.text);
}

const server = spawn(process.execPath, ['node_modules/vite/bin/vite.js', 'preview', '--port', String(PORT), '--strictPort'], { stdio: 'pipe' });
await new Promise((resolve, reject) => {
  server.stdout.on('data', (d) => String(d).includes(String(PORT)) && resolve());
  server.on('exit', (code) => reject(new Error(`preview exited ${code}`)));
  setTimeout(() => reject(new Error('preview did not start')), 20000);
});

/** Before the app: a fixed random seed and a fake voice that records what is spoken. */
function initScript() {
  let seed = 20261128;
  Math.random = () => {
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  window.__spoken = [];
  window.SpeechSynthesisUtterance = class { constructor(text) { this.text = text; } };
  const voice = { voiceURI: 'fake', name: 'Fake', lang: 'en-GB', localService: true, default: true };
  Object.defineProperty(window, 'speechSynthesis', {
    configurable: true,
    value: { getVoices: () => [voice], speaking: false, pending: false, cancel() {}, addEventListener() {}, removeEventListener() {}, speak(u) { window.__spoken.push(u.text); } },
  });
}

/** Everything the learner owns (all profile sections except settings), straight from IndexedDB. */
const learnerData = (page) =>
  page.evaluate(
    () =>
      new Promise((resolve, reject) => {
        const open = indexedDB.open('hanashishou');
        open.onerror = () => reject(open.error);
        open.onsuccess = () => {
          const all = {};
          const cur = open.result.transaction('profile').objectStore('profile').openCursor();
          cur.onsuccess = () => {
            const c = cur.result;
            if (c) {
              if (c.key !== 'settings') all[c.key] = c.value;
              c.continue();
            } else resolve(JSON.stringify(all));
          };
        };
      }),
  );

const failures = [];
const check = (cond, msg) => {
  if (!cond) {
    failures.push(msg);
    console.log(`  ✗ ${msg}`);
  }
};
const vis = (loc) => loc.isVisible().catch(() => false);

async function newPage(browser, opts) {
  const context = await browser.newContext({ serviceWorkers: 'block', ...opts });
  await context.addInitScript(initScript);
  const page = await context.newPage();
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  // First run: the comfort check and the voice check, as a new learner sees them.
  await page.goto(URL);
  await page.getByTestId('comfort').waitFor({ timeout: 8000 });
  for (let i = 0; i < 8 && (await vis(page.getByTestId('comfort'))); i++) await page.getByTestId('comfort-next').click();
  await page.getByTestId('onboarding-done').click();
  await page.getByTestId('start-first').waitFor();
  await page.evaluate(() => (location.hash = '#/focus'));
  await page.getByTestId('focus-home').waitFor({ timeout: 10000 });
  return { page, errors };
}

// ---------- solo: self-paced on a phone, taps only ----------
async function solo(browser) {
  console.log('solo (phone, 390x844)');
  const { page, errors } = await newPage(browser, { ...devices['iPhone 13'] });
  check(await page.getByTestId('focus-view-personal').getAttribute('aria-pressed') === 'true', 'phone view is the default');
  const cards = page.getByTestId('focus-lesson');
  check((await cards.count()) === 3, `three lessons on Focus home (got ${await cards.count()})`);
  await cards.first().click();
  await page.getByTestId('lesson').waitFor();
  const mins = await page.getByTestId('lesson-stage-min').allInnerTexts();
  check(mins.length === 5 && mins.every((m) => /\d+ min/.test(m)), `the timeline shows the minutes of all five parts (${mins.join(', ')})`);
  check(await vis(page.getByTestId('lesson-clock')), 'the current part shows its clock');
  check(!(await vis(page.getByTestId('class-bar'))), 'no class bar in phone view');
  if (process.env.SHOTS_DIR) await page.screenshot({ path: path.join(SHOTS, 'phone-intro.png') });

  const formats = new Set();
  const stages = new Set();
  let firstSlip = true;
  let shots = new Set();
  for (let n = 0; n < 80; n++) {
    if (await vis(page.getByTestId('lesson-summary'))) break;
    stages.add(await page.locator('.lesson-timeline li.on > button').getAttribute('data-testid').catch(() => ''));
    if (await vis(page.getByTestId('lesson-intro'))) { await page.getByTestId('lesson-start').click(); continue; }
    if (await vis(page.getByTestId('lesson-model'))) {
      await page.locator('[data-testid=lesson-model] .lesson-say button').first().click().catch(() => {});
      await page.getByTestId('lesson-next').click();
      continue;
    }
    if (await vis(page.getByTestId('lesson-talk'))) {
      await page.getByTestId('lesson-talk-start').click();
      await page.getByTestId('lesson-talk-done').click();
      await page.getByTestId('lesson-talk-smooth').click();
      await page.getByTestId('lesson-talk-models').waitFor();
      await page.getByTestId('lesson-next').click();
      continue;
    }
    const item = page.locator('[data-testid^=lesson-item-]');
    const kind = (await item.getAttribute('data-testid')).slice('lesson-item-'.length);
    formats.add(kind);
    if (kind === 'choice') {
      const right = page.locator('[data-testid=lesson-option][data-verdict=correct]');
      for (let k = 0; k < (await right.count()); k++) await right.nth(k).click();
      await page.getByTestId('lesson-check').click();
      check((await page.getByTestId('lesson-level').count()) >= 2, 'a choice item shows the levels of its correct answers');
      check((await page.getByTestId('lesson-error-type').count()) >= 1, 'a choice item shows the error type of its wrong answer');
    } else if (kind === 'pair') {
      await page.locator('[data-testid=lesson-option][data-verdict=correct]').click();
      check((await page.locator('[data-testid=lesson-verdict][data-verdict=wrong]').count()) === 1, 'a pair shows why the wrong one fails');
    } else if (kind === 'spot') {
      await page.getByTestId('lesson-show').click();
      check((await page.getByTestId('lesson-level').count()) >= 1, 'spot the error shows the model answer with its level');
      if (!shots.has(kind) && process.env.SHOTS_DIR) await page.screenshot({ path: path.join(SHOTS, `phone-${kind}.png`), fullPage: true });
      shots.add(kind);
      await page.getByTestId('lesson-rate-right').click();
      continue;
    } else if (kind === 'slip') {
      if (firstSlip) {
        await page.locator('[data-testid=lesson-line][data-verdict=correct]').first().click();
        check(await vis(page.locator('.lesson-line.fine')), 'tapping a fine line says it is fine');
        firstSlip = false;
      }
      await page.locator('[data-testid=lesson-line][data-verdict=wrong]').click();
      check(await vis(page.getByTestId('lesson-l1')), 'find the slip explains why Japanese speakers make it');
    }
    // Hear the right answers (never a wrong one).
    const sayBtns = page.locator('.lesson-verdict.right .lesson-say button:first-child');
    if (await sayBtns.count()) await sayBtns.first().click();
    if (!shots.has(kind) && process.env.SHOTS_DIR) await page.screenshot({ path: path.join(SHOTS, `phone-${kind}.png`), fullPage: true });
    shots.add(kind);
    await page.getByTestId('lesson-next').click();
  }
  check(await vis(page.getByTestId('lesson-summary')), 'the solo run reaches the summary');
  check(['a', 'b', 'c', 'd'].length === formats.size, `all four formats met (${[...formats].join(', ')})`);
  check(stages.size >= 5, `all five parts visited (${[...stages].join(', ')})`);
  const exit = await page.getByTestId('lesson-exit-score').innerText();
  check(/5 of 5/.test(exit), `the exit check is scored (${exit})`);
  const data = JSON.parse(await learnerData(page));
  const saved = Object.keys(data.focus?.units ?? {}).filter((k) => k.startsWith('tenses-lesson/'));
  check(saved.length >= 30, `the solo run saved the learner's results (${saved.length} units)`);
  const spoken = await page.evaluate(() => window.__spoken);
  check(spoken.length > 0, 'speech played from the taps');
  check(!spoken.some((s) => wrongTexts.has(s)), 'no wrong sentence was read aloud');
  check(!errors.length, `no page errors (${errors.join(' | ')})`);
  console.log(`  ✓ solo: ${formats.size} formats, ${stages.size} parts, ${saved.length} results saved, exit check "${exit}"`);
  await page.context().close();
}

// ---------- class view: teacher-led, keyboard / clicker only ----------
async function classView(browser) {
  console.log('class view (laptop, 1280x720)');
  const { page, errors } = await newPage(browser, { viewport: { width: 1280, height: 720 } });
  await page.getByTestId('focus-view-class').click();
  check(!(await page.getByTestId('class-record').isChecked()), '"Record for this learner" is off by default');
  const before = await learnerData(page);
  await page.evaluate(() => (location.hash = '#/focus/lesson/prepositions-lesson'));
  await page.getByTestId('lesson-intro').waitFor();
  check(await vis(page.getByTestId('lesson-teacher')), 'the teacher tip shows in class view');
  check(await vis(page.getByTestId('class-bar')), 'the class bar (with the Record switch) shows in a lesson');
  const key = async (k) => { await page.keyboard.press(k); await page.waitForTimeout(40); };

  // Jump to a part from the timeline, and back to the start.
  await page.getByTestId('lesson-stage-wrapup').click();
  check((await page.getByTestId('lesson-intro').getAttribute('data-stage')) === 'wrapup', 'a part can be jumped to from the timeline');
  await page.getByTestId('lesson-stage-warmup').click();

  let revealedBeforeMove = 0;
  let items = 0;
  let presses = 0;
  let backChecked = false;
  let overflow = 0;
  let shot = false;
  for (; presses < 400; presses++) {
    if (await vis(page.getByTestId('lesson-summary'))) break;
    if ((await page.evaluate(() => document.documentElement.scrollWidth)) > 1280) overflow++;
    const item = page.locator('[data-testid^=lesson-item-]');
    if (await vis(item)) {
      const id = await item.getAttribute('data-item');
      const kind = (await item.getAttribute('data-testid')).slice('lesson-item-'.length);
      items++;
      if (kind === 'choice') await key('1'); // a number key picks an option
      await key('ArrowRight'); // reveals (or checks) first...
      const still = (await item.getAttribute('data-item').catch(() => '')) === id;
      const shown = await vis(page.locator('[data-testid^=lesson-item-] .lesson-verdicts').first());
      if (still && shown) revealedBeforeMove++;
      if (!shot && kind === 'choice' && process.env.SHOTS_DIR) { await page.screenshot({ path: path.join(SHOTS, 'class-1280x720-choice-revealed.png') }); shot = true; }
      await key('p'); // P plays a right answer (never a wrong one)
      await key('ArrowRight'); // ...then moves on
      if (!backChecked && items === 3) {
        await key('ArrowLeft');
        const back = page.locator('[data-testid^=lesson-item-]');
        check((await back.getAttribute('data-item').catch(() => '')) === id && (await vis(page.locator('.lesson-verdicts').first())), '← goes back to the item just done, shown answered');
        await key('ArrowRight');
        backChecked = true;
      }
      continue;
    }
    await key('ArrowRight'); // intro, model, talk (start → stop → models → next)
  }
  check(await vis(page.getByTestId('lesson-summary')), `the clicker reaches the summary (${presses} presses)`);
  check(items >= 30, `the clicker went through every item (${items})`);
  check(revealedBeforeMove === items, `Next revealed each item before moving on (${revealedBeforeMove} of ${items})`);
  check(overflow === 0, `nothing wider than the screen (${overflow} screens overflowed)`);
  const spoken = await page.evaluate(() => window.__spoken);
  check(!spoken.some((s) => wrongTexts.has(s)), 'P never read a wrong sentence aloud');
  const after = await learnerData(page);
  check(after === before, 'with Record off, the class run left the learner\'s data unchanged');
  check(!errors.length, `no page errors (${errors.join(' | ')})`);
  console.log(`  ✓ class: ${items} items by keys in ${presses} presses, learner data unchanged`);
  await page.context().close();
}

const browser = await chromium.launch();
try {
  await solo(browser);
  await classView(browser);
} catch (e) {
  failures.push(String(e?.stack ?? e));
  console.error(e);
} finally {
  await browser.close();
  server.kill();
}
if (failures.length) {
  console.error(`\nLesson e2e failed: ${failures.length} check(s).`);
  process.exit(1);
}
console.log('\nLesson e2e passed.');
