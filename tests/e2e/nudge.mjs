// Clearer instructions (Sam, 22 Dec 2026), end to end on the built app: every exercise opens with its action line in the three
// interface languages; a scene shows the path of a turn (scene, their line, your turn), says what to read and outlines it; and
// a student who pauses for a long time gets one tip and an outline on the next step, never on the right answer: over the
// choices, Continue, the options and Next; taken away by a tap, ✕ or Escape, then a rest; none in a timed test, class view,
// pair mode or with the setting off; no pulse with reduced motion. The page's clock is Playwright's, so nothing here waits.
// Screenshots with SHOTS_DIR. Usage: npm run build && node tests/e2e/nudge.mjs
import { createRequire } from 'node:module';
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';

const { chromium, devices } = createRequire(import.meta.url)('playwright');
const PORT = 4184;
const URL = `http://localhost:${PORT}/`;
const SHOTS = process.env.SHOTS_DIR ?? 'test-results';
fs.mkdirSync(SHOTS, { recursive: true });

const server = spawn(process.execPath, ['node_modules/vite/bin/vite.js', 'preview', '--port', String(PORT), '--strictPort'], { stdio: 'pipe' });
await new Promise((resolve, reject) => {
  server.stdout.on('data', (d) => String(d).includes(String(PORT)) && resolve());
  server.on('exit', (code) => reject(new Error(`preview exited ${code}`)));
  setTimeout(() => reject(new Error('preview did not start')), 20000);
});

function initScript() {
  window.SpeechSynthesisUtterance = class { constructor(text) { this.text = text; } };
  const voice = { voiceURI: 'fake', name: 'Fake', lang: 'en-GB', localService: true, default: true };
  Object.defineProperty(window, 'speechSynthesis', {
    configurable: true,
    value: { getVoices: () => [voice], speaking: false, pending: false, cancel() {}, addEventListener() {}, removeEventListener() {}, speak() {} },
  });
}

const failures = [];
const check = (cond, msg) => {
  if (!cond) failures.push(msg);
  console.log(`  ${cond ? '✓' : '✗'} ${msg}`);
};
const vis = (loc) => loc.isVisible().catch(() => false);
/** Let a smooth scroll end first (its scroll events count as the student being there), then turn the clock on. */
const wait = async (page, s) => {
  await page.waitForTimeout(700);
  await page.clock.runFor(s * 1000);
};
const tip = (page) => vis(page.locator('.nudge-tip'));
const shot = (page, name) => (process.env.SHOTS_DIR ? page.screenshot({ path: path.join(SHOTS, `nudge-${name}.png`) }) : null);

const putSettings = (page, patch) =>
  page.evaluate(
    (patch) =>
      new Promise((resolve, reject) => {
        const open = indexedDB.open('hanashishou');
        open.onerror = () => reject(open.error);
        open.onsuccess = () => {
          const store = open.result.transaction('profile', 'readwrite').objectStore('profile');
          const get = store.get('settings');
          get.onsuccess = () => {
            const put = store.put({ ...(get.result ?? {}), ...patch }, 'settings');
            put.onsuccess = () => resolve();
            put.onerror = () => reject(put.error);
          };
        };
      }),
    patch,
  );

const SEEN = ['start', 'continue', 'choose', 'recall', 'predict', 'speak', 'end', 'game.sentence_builder', 'game.phrase_fit', 'game.vocab_quiz'];
const browser = await chromium.launch();
const errors = [];
let page;

/** A learner with onboarding done; `settings` over the defaults. */
async function learner(settings = {}, opts = {}) {
  const context = await browser.newContext({ serviceWorkers: 'block', ...devices['iPhone 13'], ...opts });
  await context.addInitScript(initScript);
  page = await context.newPage();
  page.on('pageerror', (e) => errors.push(e.message));
  await page.clock.install();
  await page.goto(URL);
  await page.getByTestId('comfort').waitFor({ timeout: 10000 });
  await putSettings(page, { firstRunDone: true, guideSeen: SEEN, ...settings });
  await page.reload();
  await page.getByTestId('start-first').waitFor();
  return page;
}
const open = async (hash) => {
  await page.evaluate(() => (location.hash = '#/'));
  await page.evaluate((h) => (location.hash = h), hash);
};
/** Past the introduction of a lesson, to its first exercise. */
async function toExercise() {
  for (let i = 0; i < 200; i++) {
    if (await vis(page.getByTestId('action-line').first())) return;
    const on = page.locator('[data-testid=lesson-start], [data-testid=lesson-next]').first();
    if (await vis(on)) await on.click();
    await page.waitForTimeout(50);
  }
  throw new Error(`no action line on ${await page.evaluate(() => location.hash)}`);
}
/** Play on until `done` is on the screen: answers the opener, then Continue. */
async function playTo(done) {
  for (let i = 0; i < 80; i++) {
    if (await vis(page.locator(done).first())) return;
    for (const sel of ['[data-testid=opener-option][data-correct=true]:not([disabled])', '[data-testid=continue]', '.action-bar .choice', '[data-testid=rate]'])
      if (await vis(page.locator(sel).first())) {
        await page.locator(sel).first().click();
        break;
      }
    await page.waitForTimeout(40);
  }
  throw new Error(`never reached ${done}`);
}
const EPISODE = '#/play/health/gym_membership';

/** The tip and what it points at. */
const state = () =>
  page.evaluate(() => {
    const r = (e) => e.getBoundingClientRect();
    const t = document.querySelector('.nudge-tip');
    const b = r(t);
    const targets = [...document.querySelectorAll('.nudge-target')];
    return {
      text: document.querySelector('.nudge-text').textContent,
      live: document.querySelector('.nudge-live[role=status]').textContent,
      targets: targets.map((e) => e.className),
      covers: targets.some((e) => r(e).top < b.bottom && r(e).bottom > b.top),
      inView: b.top >= 0 && b.bottom <= innerHeight && b.left >= 0 && b.right <= innerWidth,
      one: targets.some((e) => e.matches('.choice, .quiz-option, .opener-option, .tile')),
      pulse: targets.length ? getComputedStyle(targets[0]).animationName : '',
      focus: document.activeElement?.tagName,
    };
  });

const EXERCISES = [
  '#/focus/tenses?mode=2',
  '#/focus/sounds?mode=2',
  '#/focus/lesson/tenses-lesson',
  '#/exam/5?mode=practice',
  '#/exam/7?mode=practice',
  '#/exam/3?mode=practice',
  '#/exam/mixed-20',
  '#/warmup',
  '#/primer/hello',
];

try {
  for (const uiLang of ['en', 'ja', 'ms']) {
    await learner({ uiLang });
    for (const hash of EXERCISES) {
      await open(hash);
      await toExercise();
      const o = await page.evaluate(() => {
        const l = document.querySelector('[data-action]');
        const opts = document.querySelector('.quiz-options, .focus-tokens, .sb-tiles, .lesson-lines');
        return { text: l.innerText.trim(), first: !opts || l.getBoundingClientRect().top < opts.getBoundingClientRect().top, wide: document.documentElement.scrollWidth <= innerWidth };
      });
      check(o.text && !/action\.|\{/.test(o.text) && o.first && o.wide, `${uiLang} ${hash} opens with «${o.text}»`);
    }
    await open(EPISODE);
    await page.getByTestId('guide-path').waitFor();
    if (uiLang === 'en') await shot(page, 'opener-en');
    await playTo('.action-bar .choice');
    const g = await page.evaluate(() => ({ step: document.querySelector('.guide-path .now').innerText, done: document.querySelectorAll('.guide-path .done').length, text: document.querySelector('.guide-do').innerText, guide: document.querySelector('.guide').dataset.kind, wide: document.documentElement.scrollWidth <= innerWidth }));
    check(g.text && !/guide\.|\{who\}/.test(g.text) && g.wide, `${uiLang} a choice in a scene (${g.guide}): ${g.done} steps done, now «${g.step.replace(/\n/g, ' ')}», «${g.text.replace(/\n/g, ' ')}»`);
    await shot(page, `scene-choice-${uiLang}`);
    await page.context().close();
  }

  console.log('A scene, step by step');
  await learner();
  await open(EPISODE);
  await page.getByTestId('guide-path').waitFor();
  check((await page.locator('.guide-path [aria-current=step]').innerText()).includes('Scene'), 'the scene is step 1');
  await wait(page, 75);
  check((await tip(page)) && (await state()).targets.join().includes('choices') && (await state()).text.includes('passage'), 'a pause at the opener points at its answers');
  await shot(page, 'opener-tip');
  await page.locator('[data-testid=opener-option][data-correct=true]').click();
  await playTo('.msg.awaiting');
  if (await vis(page.getByTestId('continue'))) {
    check((await page.locator('.guide-path [aria-current=step]').innerText()).includes('Their line'), 'their line is step 2, and the newest line is outlined');
    check((await page.locator('.msg.awaiting').count()) === 1, 'only the line to read now');
    await shot(page, 'scene-continue');
  }
  await wait(page, 150);
  check(await tip(page), 'after the rest, a pause at Continue gets a tip');
  await shot(page, 'scene-continue-tip');
  await page.keyboard.press('Escape');
  check(!(await tip(page)), 'Escape closes it');
  await wait(page, 300);
  check(!(await tip(page)), 'and five minutes later there is still none');
  await page.context().close();

  await learner();
  await open(EPISODE);
  await playTo('.guide[data-kind=choose]');
  check((await page.locator('.guide-path [aria-current=step]').innerText()).includes('Your turn'), 'a reply is step 3');
  check(await vis(page.locator('.msg.awaiting .bubble').first()), 'the line to answer is outlined');
  await wait(page, 15);
  check(!(await tip(page)), 'no tip after 15 seconds');
  await wait(page, 50);
  let s = await state();
  check((await tip(page)) && s.targets.join().includes('choices') && s.targets.join().includes('bubble') && !s.one, `a pause outlines their line and all the replies, not one of them: «${s.text}»`);
  check(s.inView && !s.covers && s.live && s.text.includes(s.live) && s.focus === 'BODY', 'the tip is in view, covers neither, is in the live region, and focus has not moved');
  check(s.pulse === 'nudge-pulse', 'the outline pulses');
  await shot(page, 'scene-reply-tip');
  await page.locator('.action-bar .choice').first().click();
  check(!(await tip(page)) && !(await page.locator('.nudge-target').count()), 'choosing takes it away');
  await page.context().close();

  console.log('An exercise');
  await learner();
  await open('#/exam/5?mode=practice');
  await page.getByTestId('exam-option').first().waitFor();
  await wait(page, 65);
  s = await state();
  check((await tip(page)) && s.targets.join().includes('quiz-options') && !s.one && !s.covers, `a pause outlines all the options: «${s.text}»`);
  await shot(page, 'exam-tip');
  await page.locator('.nudge-close').click();
  check(!(await tip(page)), '✕ closes it');
  await wait(page, 300);
  check(!(await tip(page)), 'and it stays away');
  await open('#/focus/lesson/tenses-lesson');
  await toExercise();
  await shot(page, 'lesson-line');
  await wait(page, 330);
  check(await tip(page), 'ten minutes after ✕ tips may come again');
  await page.context().close();

  console.log('Where there are none');
  await learner();
  await open('#/exam/mixed-20');
  await page.getByTestId('exam-timer').waitFor();
  await wait(page, 200);
  check(!(await tip(page)), 'none in a timed test');
  await page.context().close();
  await learner({ focusView: 'class' }, { viewport: { width: 1920, height: 1080 }, isMobile: false, hasTouch: false, deviceScaleFactor: 1 });
  await open('#/focus/tenses?mode=2');
  await page.getByTestId('action-line').waitFor();
  check((await page.locator('.focus-class').count()) === 1, 'class view on a TV');
  await shot(page, 'class-tv');
  await wait(page, 200);
  check(!(await tip(page)), 'none in class view');
  await page.context().close();
  await learner({ nudge: false });
  await open(EPISODE);
  await playTo('.action-bar .choice');
  await wait(page, 200);
  check(!(await tip(page)), 'none with the setting off');
  await open('#/settings');
  const row = page.locator('[data-option=nudge]');
  check((await row.locator('[aria-pressed=true]').innerText()) === 'Off', 'the setting shows Off');
  await row.locator('button').first().click();
  check((await row.locator('[aria-pressed=true]').innerText()) === 'On', 'and switches back on');
  await page.context().close();
  await learner({ guidance: 'minimal' });
  await open(EPISODE);
  await playTo('.action-bar .choice');
  check(!(await page.locator('.guide-path').count()), 'Minimal instructions leave the path out');
  await page.context().close();

  console.log('Free talk');
  await learner();
  await open('#/arena/mamak/staff');
  await page.getByTestId('aid-some').click();
  await page.getByTestId('arena-start').click();
  await page.getByTestId('arena-turn').waitFor();
  await wait(page, 15);
  check(!(await tip(page)), 'no tip while there is still time to think');
  await wait(page, 50);
  s = await state();
  check((await tip(page)) && s.inView, 'a long pause outlines the ideas to say');
  const helpBtn = (await page.getByTestId('arena-help').innerText()).replace('🛟', '').trim();
  check((await page.locator('.nudge-tip').innerText()).includes(helpBtn), 'and the tip names the button for more help');
  await shot(page, 'free-talk');
  await page.context().close();

  console.log('Role-play');
  await learner();
  await open('#/roleplay/health/gym_membership');
  await page.getByTestId('rp-setup').waitFor();
  await page.getByTestId('aid-some').click();
  await page.getByTestId('rp-start').click();
  await page.getByTestId('rp-turn').waitFor();
  await wait(page, 65);
  s = await state();
  check((await tip(page)) && s.inView, 'a long pause points at the way on');
  const rpHelp = (await page.getByTestId('rp-help').innerText()).replace('🛟', '').trim();
  check((await page.locator('.nudge-tip').innerText()).includes(rpHelp), 'and the tip names the button for more help');
  await shot(page, 'roleplay');
  await page.context().close();
  await learner();
  await open('#/roleplay/health/gym_membership');
  await page.getByTestId('rp-person').click();
  await page.getByTestId('rp-start').click();
  await page.getByTestId('rp-turn').waitFor();
  await wait(page, 100);
  check(!(await tip(page)), 'none when a classmate or the teacher plays the other person');
  await page.context().close();

  console.log('Reduced motion, and a phone held sideways');
  await learner({}, { reducedMotion: 'reduce', viewport: { width: 844, height: 390 } });
  await open(EPISODE);
  await playTo('.guide[data-kind=choose]');
  await shot(page, 'scene-landscape');
  const fits = await page.evaluate(() => {
    const bar = document.querySelector('.action-bar').getBoundingClientRect();
    const first = document.querySelector('.action-bar .choice').getBoundingClientRect();
    return first.bottom <= bar.bottom + 1 && first.top >= bar.top;
  });
  check(fits, 'the first reply is on the screen without scrolling');
  await wait(page, 65);
  s = await state();
  check((await tip(page)) && s.pulse === 'none' && s.inView, 'with reduced motion the outline is still');
  await shot(page, 'scene-landscape-tip');
  await page.context().close();
  check(!errors.length, `no script errors${errors.length ? `: ${errors[0]}` : ''}`);
} catch (e) {
  failures.push(e.message);
  console.log(`  ✗ ${e.stack}`);
  if (page) await page.screenshot({ path: path.join(SHOTS, 'FAILED-nudge.png') }).catch(() => {});
} finally {
  await browser.close();
  server.kill();
}
if (failures.length) {
  console.log(`\n${failures.length} failed:\n- ${failures.join('\n- ')}`);
  process.exit(1);
}
console.log('\nAction lines, scene guide and nudge: all passed.');
