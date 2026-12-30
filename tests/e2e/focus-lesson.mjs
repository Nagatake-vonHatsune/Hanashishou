// Lesson mode (Focus), end to end in a real browser: one lesson self-paced on a phone (taps), and five lessons
// teacher-led in class view (keyboard / presenter-clicker keys only: prepositions and the four Business lessons),
// on top of the built app. Focus home lists the three Focus lessons, then the four under a "Business" heading.
//   Solo: the five timed parts, every format (a) to (d), verdicts with levels and error types, a summary with the exit
//         check, results saved for the learner, and no wrong sentence ever read aloud.
//   Flow (Sam, 28 Nov 2026): a "too blunt" pick shows in amber with its softer version, every option shows its meaning,
//         wrong and blunt picks go to Redo my mistakes (and are played again there), and a reload mid-lesson resumes
//         at the start of the current part.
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

// Every wrong or blunt sentence in the lessons, so the test can prove none of them is ever spoken.
const LESSONS = path.resolve(import.meta.dirname, '../../content/focus/lessons');
const wrongTexts = new Set();
for (const f of fs.readdirSync(LESSONS).filter((x) => x.endsWith('.json'))) {
  const l = JSON.parse(fs.readFileSync(path.join(LESSONS, f), 'utf8'));
  for (const st of [...l.stages, { steps: l.spare ?? [] }]) for (const s of st.steps) for (const o of s.options ?? []) if (o.verdict === 'wrong' || o.verdict === 'blunt') wrongTexts.add(o.text);
}

// Played through by keys in class view: the Focus lesson from PR #5, then every Business and every Daily life lesson.
const CLASS_LESSONS = ['prepositions-lesson', 'biz-meetings', 'biz-calls', 'biz-numbers', 'biz-negotiating', 'biz-team-presentation', 'biz-workshop-change', 'biz-uncertain-finding', 'daily-home', 'daily-services', 'daily-health', 'daily-social'];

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

/** After an answer: every option (or line) of the item shows its verdict with a meaning, whatever was picked. */
async function meaningsShown(page, kind) {
  const verdicts = await page.locator('[data-testid^=lesson-item-] [data-testid=lesson-verdict]').count();
  const meanings = await page.locator('[data-testid^=lesson-item-] [data-testid=lesson-verdict] [data-testid=option-meaning]').count();
  const options = kind === 'slip' ? await page.getByTestId('lesson-line').count() : kind === 'spot' ? verdicts : await page.getByTestId('lesson-option').count();
  return { ok: verdicts >= 2 && verdicts === options && meanings === verdicts, verdicts, meanings, options };
}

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
  await page.getByTestId('home-all').click();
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
  check((await cards.count()) === 14, `fourteen lessons on Focus home (got ${await cards.count()})`);
  const biz = page.locator('[data-testid=lesson-group-business] [data-testid=focus-lesson]');
  check((await biz.count()) === 7 && /business/i.test(await page.locator('[data-testid=lesson-group-business] h3').innerText()), `seven lessons under the "Business" heading (got ${await biz.count()})`);
  const order = await page.locator('[data-testid=focus-lessons] [data-testid=focus-lesson]').evaluateAll((els) => els.map((e) => e.getAttribute('href')));
  check(order.slice(3, 10).every((h) => /biz-/.test(h ?? '')) && order.slice(0, 3).every((h) => !/biz-|daily-/.test(h ?? '')), `the Business lessons come after the Focus lessons (${order.join(', ')})`);
  const daily = page.locator('[data-testid=lesson-group-daily] [data-testid=focus-lesson]');
  check((await daily.count()) === 4 && /daily life/i.test(await page.locator('[data-testid=lesson-group-daily] h3').innerText()), `four lessons under the "Daily life" heading (got ${await daily.count()})`);
  check(order.slice(10).every((h) => /daily-/.test(h ?? '')), `the Daily life lessons come after the Business lessons (${order.join(', ')})`);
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
  let meaningItems = 0;
  let missedOnPurpose = ''; // the first slip: a fine line tapped first, so it scores 0 and goes to Redo my mistakes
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
      const ms = await meaningsShown(page, kind);
      check(ms.ok, `(spot) every sentence shows its meaning (${ms.meanings} of ${ms.verdicts})`);
      meaningItems++;
      if (!shots.has(kind) && process.env.SHOTS_DIR) await page.screenshot({ path: path.join(SHOTS, `phone-${kind}.png`), fullPage: true });
      shots.add(kind);
      await page.getByTestId('lesson-rate-right').click();
      continue;
    } else if (kind === 'slip') {
      if (firstSlip) {
        missedOnPurpose = await item.getAttribute('data-item');
        await page.locator('[data-testid=lesson-line][data-verdict=correct]').first().click();
        check(await vis(page.locator('.lesson-line.fine')), 'tapping a fine line says it is fine');
        firstSlip = false;
      }
      await page.locator('[data-testid=lesson-line][data-verdict=wrong], [data-testid=lesson-line][data-verdict=blunt]').click();
      check(await vis(page.getByTestId('lesson-l1')), 'find the slip explains why Japanese speakers make it');
    }
    const ms = await meaningsShown(page, kind);
    check(ms.ok, `(${kind}) every option shows its meaning after the answer (${ms.meanings} meanings, ${ms.verdicts} verdicts, ${ms.options} options)`);
    meaningItems++;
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
  await page.getByTestId('next-go').waitFor({ timeout: 5000 }).catch(() => undefined);
  check((await page.locator('.lesson-summary .btn.primary').count()) === 1 && (await vis(page.getByTestId('next-go'))) && (await vis(page.getByTestId('end-home'))), 'the summary leads on to a related exercise, with Home beside it');
  const data = JSON.parse(await learnerData(page));
  const saved = Object.keys(data.focus?.units ?? {}).filter((k) => k.startsWith('tenses-lesson/'));
  check(saved.length >= 30, `the solo run saved the learner's results (${saved.length} units)`);
  const spoken = await page.evaluate(() => window.__spoken);
  check(spoken.length > 0, 'speech played from the taps');
  check(!spoken.some((s) => wrongTexts.has(s)), 'no wrong sentence was read aloud');
  check(!errors.length, `no page errors (${errors.join(' | ')})`);
  check(meaningItems >= 30, `meanings checked on every item (${meaningItems})`);
  const mistakes = (data.mistakes ?? []).filter((m) => m.focusPack === 'tenses-lesson').map((m) => m.unitId);
  check(mistakes.length === 1 && mistakes[0] === missedOnPurpose, `only the item missed on purpose went to Redo my mistakes (${mistakes.join(', ')}; expected ${missedOnPurpose})`);
  console.log(`  ✓ solo: ${formats.size} formats, ${stages.size} parts, ${saved.length} results saved, meanings on ${meaningItems} items, exit check "${exit}"`);
  await page.context().close();
}

// ---------- class view: teacher-led, keyboard / clicker only ----------
async function classView(browser, lessonId) {
  console.log(`class view (laptop, 1280x720): ${lessonId}`);
  const { page, errors } = await newPage(browser, { viewport: { width: 1280, height: 720 } });
  await page.getByTestId('focus-view-class').click();
  check(!(await page.getByTestId('class-record').isChecked()), '"Record for this learner" is off by default');
  const before = await learnerData(page);
  await page.evaluate((id) => (location.hash = `#/focus/lesson/${id}`), lessonId);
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
      if (!shot && kind === 'choice' && process.env.SHOTS_DIR && lessonId === CLASS_LESSONS[0]) { await page.screenshot({ path: path.join(SHOTS, 'class-1280x720-choice-revealed.png') }); shot = true; }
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
  check(!(await vis(page.getByTestId('next-card'))), 'class view stays quiet: no next exercise is pushed');
  check(items >= 30, `the clicker went through every item (${items})`);
  check(revealedBeforeMove === items, `Next revealed each item before moving on (${revealedBeforeMove} of ${items})`);
  check(overflow === 0, `nothing wider than the screen (${overflow} screens overflowed)`);
  const spoken = await page.evaluate(() => window.__spoken);
  check(!spoken.some((s) => wrongTexts.has(s)), 'P never read a wrong sentence aloud');
  const after = await learnerData(page);
  check(after === before, 'with Record off, the class run left the learner\'s data unchanged');
  check(!errors.length, `no page errors (${errors.join(' | ')})`);
  console.log(`  ✓ class ${lessonId}: ${items} items by keys in ${presses} presses, learner data unchanged`);
  await page.context().close();
}

// ---------- flow: blunt in amber, meanings, Redo my mistakes, resume after a reload ----------
async function flow(browser) {
  console.log('flow (phone): blunt, meanings, Redo my mistakes, reload');
  const { page, errors } = await newPage(browser, { ...devices['iPhone 13'] });
  await page.evaluate(() => (location.hash = '#/focus/lesson/softening-lesson'));
  await page.getByTestId('lesson-intro').waitFor();
  await page.getByTestId('lesson-start').click();
  // Warm-up: a talk step, then sof-l01 (picked wrong on purpose), sof-l02 (right), sof-l03 (the blunt line).
  await page.getByTestId('lesson-talk-start').click();
  await page.getByTestId('lesson-talk-done').click();
  await page.getByTestId('lesson-talk-smooth').click();
  await page.getByTestId('lesson-next').click();
  await page.locator('[data-item=sof-l01] [data-testid=lesson-option][data-verdict=wrong]').click();
  check(await vis(page.locator('[data-item=sof-l01] .quiz-feedback.miss')), 'a wrong pick in a pair shows as a miss (red)');
  check((await meaningsShown(page, 'pair')).ok, 'a wrong pick still shows the meaning of both options');
  await page.getByTestId('lesson-next').click();
  await page.locator('[data-item=sof-l02] [data-testid=lesson-option][data-verdict=correct]').click();
  await page.getByTestId('lesson-next').click();
  await page.locator('[data-item=sof-l03] [data-testid=lesson-line][data-verdict=blunt]').click();
  check(await vis(page.locator('.lesson-line.found.blunt')), 'the blunt line is marked amber, not red');
  check(await vis(page.locator('[data-item=sof-l03] [data-testid=lesson-blunt]').first()), 'the blunt line shows "Too blunt"');
  const colours = await page.evaluate(() => {
    const el = document.querySelector('.lesson-verdict.blunt');
    const probe = document.createElement('span');
    probe.style.color = 'var(--miss)';
    document.body.append(probe);
    const miss = getComputedStyle(probe).color;
    probe.style.color = 'var(--blunt)';
    const blunt = getComputedStyle(probe).color;
    probe.remove();
    return { border: el ? getComputedStyle(el).borderLeftColor : '', miss, blunt };
  });
  check(colours.border === colours.blunt && colours.blunt !== colours.miss, `the blunt verdict uses the amber colour, not the red one (${JSON.stringify(colours)})`);
  check(/Could I|wondering/i.test(await page.locator('.lesson-fix-inline').innerText()), 'the softer version shows as the fix');
  check((await meaningsShown(page, 'slip')).ok, 'every line of the slip shows its meaning');
  if (process.env.SHOTS_DIR) await page.screenshot({ path: path.join(SHOTS, 'phone-slip-blunt.png'), fullPage: true });
  await page.getByTestId('lesson-next').click();
  // Input: the model, then sof-l04 (a choice with a blunt option, which we tick too).
  await page.getByTestId('lesson-intro').waitFor();
  check((await page.getByTestId('lesson-intro').getAttribute('data-stage')) === 'input', 'the next part is model and input');
  await page.getByTestId('lesson-start').click();
  await page.getByTestId('lesson-next').click(); // the model step
  const opts = page.locator('[data-item=sof-l04] [data-testid=lesson-option]');
  for (let k = 0; k < (await opts.count()); k++) await opts.nth(k).click(); // every option, the blunt one included
  await page.getByTestId('lesson-check').click();
  check(await vis(page.locator('[data-item=sof-l04] .quiz-option.blunt')), 'a ticked blunt option turns amber');
  check(!/All right/i.test(await page.getByTestId('lesson-result').innerText()), 'ticking a blunt option is not scored right');
  check((await meaningsShown(page, 'choice')).ok, 'every choice option shows its meaning');
  await page.getByTestId('lesson-next').click();
  await page.locator('[data-item=sof-l05]').waitFor();
  // The profile is written to IndexedDB in the background: wait until both mistakes are saved before reloading.
  for (let k = 0; k < 30; k++) {
    const d = JSON.parse(await learnerData(page));
    if ((d.mistakes ?? []).filter((m) => m.focusPack === 'softening-lesson').length >= 2) break;
    await page.waitForTimeout(100);
  }
  // Reload mid-part: back at the start of the part we were in.
  await page.reload();
  await page.getByTestId('lesson').waitFor({ timeout: 10000 });
  await page.getByTestId('lesson-intro').waitFor();
  check((await page.getByTestId('lesson-intro').getAttribute('data-stage')) === 'input', 'a reload resumes at the start of the current part');
  check((await page.locator('.lesson-timeline li.past').count()) === 1, 'the warm-up still shows as done after the reload');
  // Redo my mistakes: sof-l01 (wrong) and sof-l04 (blunt), played again in place.
  const data = JSON.parse(await learnerData(page));
  const mine = (data.mistakes ?? []).filter((m) => m.focusPack === 'softening-lesson').map((m) => m.unitId).sort();
  check(JSON.stringify(mine) === JSON.stringify(['sof-l01', 'sof-l04']), `wrong and blunt picks went to Redo my mistakes (${mine.join(', ')})`);
  await page.evaluate(() => (location.hash = '#/games/mistakes'));
  await page.getByTestId('lesson-redo').waitFor({ timeout: 10000 });
  for (let k = 0; k < 2; k++) {
    const item = page.locator('[data-testid=lesson-redo] [data-testid^=lesson-item-]');
    const kind = (await item.getAttribute('data-testid')).slice('lesson-item-'.length);
    if (kind === 'pair') await page.locator('[data-testid=lesson-redo] [data-testid=lesson-option][data-verdict=correct]').click();
    else {
      const right = page.locator('[data-testid=lesson-redo] [data-testid=lesson-option][data-verdict=correct]');
      for (let j = 0; j < (await right.count()); j++) await right.nth(j).click();
      await page.getByTestId('lesson-check').click();
    }
    await page.getByTestId('lesson-next').click();
  }
  await page.getByTestId('game-score').waitFor();
  check(/2/.test(await page.getByTestId('game-score').innerText()), 'both lesson mistakes were redone');
  const after = JSON.parse(await learnerData(page));
  // Spaced review: a clean redo takes the lesson mistakes out of Redo until their first check, 2 days later.
  const left = (after.mistakes ?? []).filter((m) => m.focusPack === 'softening-lesson');
  check(left.length > 0 && left.every((m) => m.step === 1 && m.due > Date.now() + 86400000), `a clean redo schedules the lesson mistakes for a spaced check (${left.map((m) => m.step).join(', ')})`);
  check(!errors.length, `no page errors (${errors.join(' | ')})`);
  const spoken = await page.evaluate(() => window.__spoken);
  check(!spoken.some((s) => wrongTexts.has(s)), 'no wrong or blunt sentence was read aloud');
  console.log('  ✓ flow: blunt in amber, meanings on every option, 2 mistakes redone, resumed at the part start');
  await page.context().close();
}

const browser = await chromium.launch();
try {
  await solo(browser);
  await flow(browser);
  for (const id of CLASS_LESSONS) await classView(browser, id);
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
