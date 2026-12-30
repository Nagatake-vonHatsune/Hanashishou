// Focus class view (SPEC 8.2), end to end in a real browser: keyboard and presenter-clicker keys through a grammar round,
// an email and a talk card; "Record for this learner" off means the learner's data is unchanged afterwards; the layout
// fits at phone-sideways, iPad and laptop sizes; wake lock, fullscreen, the iPhone Home Screen tip, the portrait hint.
// Usage: npm run build && node tests/e2e/focus-class.mjs      (SHOTS_DIR=docs/focus-phase1 writes the report screenshots)

import { createRequire } from 'node:module';
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';

const { chromium, devices } = createRequire(import.meta.url)('playwright');
const PORT = 4180;
const URL = `http://localhost:${PORT}/`;
const SHOTS = process.env.SHOTS_DIR ?? 'test-results';
fs.mkdirSync(SHOTS, { recursive: true });

const server = spawn(process.execPath, ['node_modules/vite/bin/vite.js', 'preview', '--port', String(PORT), '--strictPort', ...(process.env.DIST_DIR ? ['--outDir', process.env.DIST_DIR] : [])], { stdio: 'pipe' });
await new Promise((resolve, reject) => {
  server.stdout.on('data', (d) => String(d).includes(String(PORT)) && resolve());
  server.on('exit', (code) => reject(new Error(`preview exited ${code}`)));
  setTimeout(() => reject(new Error('preview did not start')), 20000);
});

const IPHONE_UA = devices['iPhone 13'].userAgent;
const IPAD_UA = devices['iPad Pro 11'].userAgent;

// The five viewports of the brief. `full` runs also check the learner's data; all of them check the layout.
const RUNS = [
  { name: '844x390', w: 844, h: 390, ua: IPHONE_UA, mobile: true, dsf: 2, wake: 'ok', iphone: true, shots: true, portrait: true },
  { name: '932x430', w: 932, h: 430, ua: IPHONE_UA, mobile: true, dsf: 1, wake: 'reject', iphone: true },
  { name: '1180x820', w: 1180, h: 820, ua: IPAD_UA, mobile: true, dsf: 2, wake: 'none', shots: true },
  { name: '1280x720', w: 1280, h: 720, dsf: 1, wake: 'ok', fullscreen: true },
  { name: '1920x1080', w: 1920, h: 1080, dsf: 1, wake: 'ok', fullscreen: true, shots: true },
];

/** Runs in the page before the app: a fixed random seed (same items every run), a fake wake lock and a fake voice. */
function initScript({ wake, iphone }) {
  let seed = 20261128;
  Math.random = () => {
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  window.__wl = { requests: 0, releases: 0, last: null };
  if (wake === 'ok') {
    Object.defineProperty(navigator, 'wakeLock', {
      configurable: true,
      value: {
        request: async () => {
          window.__wl.requests++;
          const s = { released: false, release: async () => { s.released = true; window.__wl.releases++; } };
          window.__wl.last = s;
          return s;
        },
      },
    });
  } else if (wake === 'reject') {
    Object.defineProperty(navigator, 'wakeLock', { configurable: true, value: { request: async () => { window.__wl.requests++; throw new DOMException('not allowed', 'NotAllowedError'); } } });
  } else {
    delete Navigator.prototype.wakeLock; // an old browser: no Screen Wake Lock API at all
  }
  if (iphone) {
    // iPhone Safari has no Fullscreen API for pages.
    Object.defineProperty(document, 'fullscreenEnabled', { configurable: true, value: false });
    Object.defineProperty(document, 'webkitFullscreenEnabled', { configurable: true, value: false });
  }
  // A fake voice: records what is spoken, and whether the browser counted it as coming from a user gesture.
  window.__spoken = [];
  window.SpeechSynthesisUtterance = class { constructor(text) { this.text = text; } };
  const voice = { voiceURI: 'fake', name: 'Fake', lang: 'en-GB', localService: true, default: true };
  Object.defineProperty(window, 'speechSynthesis', {
    configurable: true,
    value: {
      getVoices: () => [voice],
      speaking: false,
      pending: false,
      cancel() {},
      addEventListener() {},
      removeEventListener() {},
      speak(u) { window.__spoken.push({ text: u.text, gesture: navigator.userActivation?.isActive === true }); },
    },
  });
}

/** Everything the learner owns, as stored on the device (all sections except settings), read straight from IndexedDB. */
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
            } else resolve(JSON.stringify(all)); // keys come back in sorted order, so equal data is an equal string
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

async function runOne(browser, cfg) {
  let page;
  try {
    await runInner(browser, cfg, (p) => (page = p));
  } catch (e) {
    if (page) {
      await page.screenshot({ path: path.join(SHOTS, `FAILED-${cfg.name}.png`) }).catch(() => {});
      console.log(`  page at failure: ${await page.evaluate(() => location.hash + ' | ' + document.body.innerText.slice(0, 300).replace(/\n+/g, ' / ')).catch(() => '?')}`);
    }
    throw e;
  }
}

async function runInner(browser, cfg, setPage) {
  const ctxOpts = { viewport: { width: cfg.w, height: cfg.h }, deviceScaleFactor: cfg.dsf, serviceWorkers: 'block' };
  if (cfg.ua) Object.assign(ctxOpts, { userAgent: cfg.ua, isMobile: !!cfg.mobile, hasTouch: !!cfg.mobile });
  const context = await browser.newContext(ctxOpts);
  await context.addInitScript(initScript, { wake: cfg.wake, iphone: !!cfg.iphone });
  const page = await context.newPage();
  setPage(page);
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  const shot = async (name) => cfg.shots && (await page.screenshot({ path: path.join(SHOTS, `class-${cfg.name}-${name}.png`) }));
  const key = async (k) => { await page.keyboard.press(k); await page.waitForTimeout(60); };
  const log = (m) => console.log(`  [${cfg.name}] ${m}`);

  // First run: the comfort check and the voice check.
  await page.goto(URL);
  await page.getByTestId('comfort').waitFor({ timeout: 8000 });
  for (let i = 0; i < 8 && (await page.getByTestId('comfort').isVisible().catch(() => false)); i++) await page.getByTestId('comfort-next').click();
  await page.getByTestId('onboarding-done').click();
  await page.getByTestId('home-all').click();
  await page.getByTestId('start-first').waitFor();

  // Class view, from the Focus home.
  await page.evaluate(() => (location.hash = '#/focus'));
  await page.getByTestId('focus-view-class').click();
  await page.getByTestId('class-bar').waitFor();

  // The layout fits: no sideways scroll, the bar and the home cards are in view.
  const noSideways = () => page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth + 1);
  check(await noSideways(), `${cfg.name}: Focus home scrolls sideways`);
  const fs0 = await page.evaluate(() => parseFloat(getComputedStyle(document.querySelector('.screen.focus-class')).fontSize));
  log(`base font ${fs0.toFixed(1)}px`);
  check(fs0 >= 14 && fs0 <= 34, `${cfg.name}: class font size ${fs0}px is outside 14-34px`);
  if (cfg.name === '844x390') await shot('focus-home');
  // Trouble spots for Japanese speakers: their own shelf, after the other packs. Most are in a topic home now (30 Dec 2026); four are not
  // one grammar topic and stay here: idioms, people, sounds, word-building.
  const trouble = page.locator('[data-testid=pack-group-trouble] [data-testid=focus-pack]');
  check((await trouble.count()) >= 4, `${cfg.name}: the trouble-spots shelf should list its packs (got ${await trouble.count()})`);

  // The Record switch is off by default.
  const rec = page.getByTestId('class-record');
  check(!(await rec.isChecked()), `${cfg.name}: Record for this learner should be off by default`);
  check(/off/i.test(await page.getByTestId('class-record-state').innerText()), `${cfg.name}: the switch state should read "off"`);

  // Wake lock: asked for in class view, asked again when the page is visible again, released when leaving class view.
  if (cfg.wake === 'ok') {
    check((await page.evaluate(() => window.__wl.requests)) >= 1, `${cfg.name}: class view did not request a screen wake lock`);
    const before = await page.evaluate(() => window.__wl.requests);
    await page.evaluate(() => { window.__wl.last.released = true; document.dispatchEvent(new Event('visibilitychange')); });
    await page.waitForTimeout(100);
    check((await page.evaluate(() => window.__wl.requests)) > before, `${cfg.name}: the wake lock was not requested again when the page became visible`);
  } else if (cfg.wake === 'reject') {
    check((await page.evaluate(() => window.__wl.requests)) >= 1, `${cfg.name}: wake lock should still be attempted`);
  } else {
    check((await page.evaluate(() => window.__wl.requests)) === 0, `${cfg.name}: no wake lock API, so none requested`);
  }

  // The menu: keys list, Fullscreen only where the API exists, the Home Screen tip on iPhone only.
  await page.getByTestId('class-menu').locator('summary').click();
  check((await page.locator('.class-keys li').count()) === 6, `${cfg.name}: the menu should list the six key groups`);
  check((await page.getByTestId('class-fullscreen').count()) === (cfg.iphone ? 0 : 1), `${cfg.name}: Fullscreen button ${cfg.iphone ? 'should be hidden (no API)' : 'should be offered'}`);
  check((await page.getByTestId('class-a2hs').count()) === (cfg.iphone ? 1 : 0), `${cfg.name}: Home Screen tip ${cfg.iphone ? 'should show on iPhone' : 'should not show off iPhone'}`);
  await page.getByTestId('class-menu').locator('summary').click();

  // Portrait phone: the "turn your phone sideways" hint shows upright and not sideways.
  if (cfg.portrait) {
    check(!(await page.getByTestId('class-rotate').isVisible()), `${cfg.name}: the sideways hint should be hidden when held sideways`);
    await page.setViewportSize({ width: 390, height: 844 });
    check(await page.getByTestId('class-rotate').isVisible(), 'upright phone: the "turn your phone sideways for the TV" hint should show');
    check(await noSideways(), 'upright phone: class view scrolls sideways');
    await page.screenshot({ path: path.join(SHOTS, 'class-390x844-portrait-hint.png') });
    await page.setViewportSize({ width: cfg.w, height: cfg.h });
  } else {
    check(!(await page.getByTestId('class-rotate').isVisible()), `${cfg.name}: the sideways hint should only show on an upright phone`);
  }

  const before = await learnerData(page);

  // ---------- grammar round, with the keyboard only ----------
  await page.evaluate(() => (location.hash = '#/focus/tenses?mode=mix'));
  await page.locator('[data-testid^=focus-item-]').first().waitFor();
  const seenTypes = new Set();
  let spokenBefore = 0;
  for (let n = 0; n < 10; n++) {
    const item = page.locator('[data-testid^=focus-item-]').first();
    const type = (await item.getAttribute('data-testid')).slice('focus-item-'.length);
    const first = !seenTypes.has(type);
    seenTypes.add(type);
    // Everything of the question fits above the fold before it is answered.
    const fits = await page.evaluate(() => {
      const el = document.querySelector('.focus-item');
      const opts = [...document.querySelectorAll('.focus-item .quiz-option, .focus-item .focus-token')];
      const bottom = Math.max(...[el, ...opts].map((x) => x.getBoundingClientRect().bottom));
      return { bottom, h: window.innerHeight, right: Math.max(...opts.map((x) => x.getBoundingClientRect().right)), w: window.innerWidth };
    });
    if (type !== 'build') check(fits.bottom <= fits.h + 1 && fits.right <= fits.w + 1, `${cfg.name}: item ${n + 1} (${type}) does not fit the screen (bottom ${Math.round(fits.bottom)}/${fits.h}, right ${Math.round(fits.right)}/${fits.w})`);
    if (type === 'choose') {
      if (first) {
        await key('1'); // choose option 1 (right or wrong, the rule is the same)
        if (!(await page.locator('.quiz-feedback.good').isVisible().catch(() => false))) {
          await key('R'); // reveal
        }
        await page.locator('.quiz-feedback.good').waitFor({ timeout: 2000 });
        const answerBeforeNext = await page.locator('.focus-gap').innerText();
        check(answerBeforeNext.trim() !== '____', `${cfg.name}: choose item has no answer after reveal`);
        await key('p'); // play audio
        await shot('choose-revealed');
        // H hides the support-language text, and again shows it.
        const support = page.locator('.screen.focus-class .bilingual .support').first();
        if (await support.count()) {
          check(await support.isVisible(), `${cfg.name}: support text should show before H`);
          await key('H');
          check(!(await support.isVisible()), `${cfg.name}: H should hide the support text`);
          await key('H');
          check(await support.isVisible(), `${cfg.name}: H again should show the support text`);
        }
      } else {
        await key('Space'); // next reveals first ...
        check(await page.locator('.quiz-feedback.good').isVisible(), `${cfg.name}: Space on an unanswered item should reveal the answer first`);
      }
    } else if (first) {
      await key('R'); // fix / build: reveal the answer
      await page.locator('.quiz-feedback.good').waitFor({ timeout: 2000 });
    } else {
      await key('PageDown'); // ... and the clicker's next
    }
    if (type === 'fix' && first) {
      await key('p');
      check(!!(await page.locator('.focus-full').count()), `${cfg.name}: fix item shows the corrected sentence after reveal`);
    }
    const progress = await page.locator('progress.focus-progress').getAttribute('value');
    await key('ArrowRight'); // ... then moves on
    const after = await page.locator('progress.focus-progress').getAttribute('value').catch(() => null);
    if (n < 9) check(Number(after) === Number(progress) + 1, `${cfg.name}: Next after the answer should move on (item ${n + 1}: ${progress} -> ${after})`);
    if (n === 1) {
      // ← goes back to the item just done (shown with its answer); → returns.
      await key('ArrowLeft');
      check(Number(await page.locator('progress.focus-progress').getAttribute('value')) === 1, `${cfg.name}: ← should go back one item`);
      check(await page.locator('.quiz-feedback.good').isVisible(), `${cfg.name}: the item stepped back to should show its answer`);
      await key('PageUp');
      check(Number(await page.locator('progress.focus-progress').getAttribute('value')) === 0, `${cfg.name}: PageUp should go back again`);
      await key('ArrowRight');
      await key('ArrowRight');
    }
  }
  await page.getByTestId('focus-score').waitFor({ timeout: 3000 });
  log(`grammar round done with keys only (types: ${[...seenTypes].join(', ')})`);
  const spoken = await page.evaluate(() => window.__spoken);
  check(spoken.length > 0, `${cfg.name}: P played no audio`);
  check(spoken.every((s) => s.gesture), `${cfg.name}: speech started outside a user gesture: ${JSON.stringify(spoken.filter((s) => !s.gesture))}`);
  spokenBefore = spoken.length;

  // ---------- email, with the keyboard only ----------
  await page.evaluate(() => (location.hash = '#/focus/emails/reschedule'));
  await page.getByTestId('email-brief').waitFor();
  await key('Space'); // brief -> gaps
  await page.getByTestId('email-gap').waitFor({ timeout: 2000 });
  check(await noSideways(), `${cfg.name}: email scrolls sideways`);
  const gapFits = await page.evaluate(() => {
    const opts = [...document.querySelectorAll('[data-testid=email-option]')];
    return { bottom: Math.max(...opts.map((x) => x.getBoundingClientRect().bottom)), h: window.innerHeight };
  });
  log(`email gap options end at ${Math.round(gapFits.bottom)} of ${gapFits.h}px`);
  await key('1'); // a pick: it may be the right register or not
  await key('R'); // highlight the right option
  check((await page.locator('[data-testid=email-option].right').count()) === 1 || (await page.locator('.focus-filled').count()) > 0, `${cfg.name}: R should highlight the right option`);
  await shot('email-gap');
  const gaps = await page.locator('.focus-slot').count();
  for (let i = 0; i < 12 && (await page.getByTestId('email-gap').isVisible().catch(() => false)); i++) await key('Space'); // reveal, then fill, gap after gap
  check((await page.getByTestId('email-write').count()) > 0 || (await page.getByTestId('email-gap').count()) === 0, `${cfg.name}: Space should fill every gap (${gaps} were open)`);
  await key('Space'); // -> write your own
  await page.getByTestId('email-draft').waitFor({ timeout: 2000 });
  // Typing letters that are also keys must not trigger them.
  await page.getByTestId('email-draft').click();
  await page.keyboard.type('r p h 1 2 3 4 ');
  check((await page.getByTestId('email-draft').inputValue()) === 'r p h 1 2 3 4 ', `${cfg.name}: typing in the email box was taken for keys`);
  check(await page.getByTestId('email-own').isVisible(), `${cfg.name}: the write step should still be open while typing`);
  await page.evaluate(() => document.activeElement?.blur());
  await key('Space'); // -> models
  await page.getByTestId('email-model-answers').waitFor({ timeout: 2000 });
  await key('P');
  await key('P');
  check((await page.evaluate(() => window.__spoken.length)) >= spokenBefore + 2, `${cfg.name}: P should read the models, one band per press`);
  await key('ArrowLeft'); // back to write
  check(await page.getByTestId('email-own').isVisible() && !(await page.getByTestId('email-model-answers').isVisible().catch(() => false)), `${cfg.name}: ← from the models should go back to the write step`);
  log('email done with keys only');

  // ---------- talk card, with the keyboard only ----------
  await page.evaluate(() => (location.hash = '#/focus/talk/small-talk'));
  await page.getByTestId('talk-card').waitFor();
  check(await noSideways(), `${cfg.name}: talk card scrolls sideways`);
  await shot('talk-card');
  await key('P'); // reads the questions
  await key('Space'); // start speaking (timer is off in class view)
  await page.getByTestId('talk-speaking').waitFor({ timeout: 2000 });
  await key('Space'); // done
  await page.getByTestId('talk-rate').waitFor({ timeout: 2000 });
  await key('1'); // rate: smooth
  await page.getByTestId('talk-models').waitFor({ timeout: 2000 });
  await key('p');
  await key('p');
  await key('Space'); // next card
  await page.waitForFunction(() => !location.hash.endsWith('/small-talk'), null, { timeout: 3000 });
  log('talk card done with keys only');

  // The sounds pack (practice only): hear and pick uses the device voice; say-it takes a self-rating.
  await page.evaluate(() => (location.hash = '#/focus/sounds?mode=2'));
  await page.locator('[data-testid^=focus-item-]').first().waitFor();
  check(await page.getByTestId('focus-practice-note').isVisible(), `${cfg.name}: the sounds round should say it is practice only`);
  let listened = 0;
  for (let n = 0; n < 9 && !(listened >= 1 && n >= 3); n++) {
    const item = page.locator('[data-testid^=focus-item-]').first();
    const kind = await item.getAttribute('data-testid');
    if (kind === 'focus-item-listen') {
      const spokenBefore = (await page.evaluate(() => window.__spoken.length));
      await page.getByTestId('focus-listen').first().click();
      const said = await page.evaluate((i) => window.__spoken.slice(i).map((x) => x.text).pop(), spokenBefore);
      const right = await page.locator('[data-testid=focus-option][data-right="1"]').innerText();
      check(!!said && right.trim().endsWith(said), `${cfg.name}: the voice should say the right option (said "${said}", right "${right.trim()}")`);
      await page.locator('[data-testid=focus-option][data-right="1"]').click();
      listened++;
    } else if (kind === 'focus-item-say') {
      await page.getByTestId('focus-say-rate').first().click();
    } else {
      check(false, `${cfg.name}: unexpected item ${kind} in the sounds pack`);
      break;
    }
    if (n === 0 && cfg.name === '844x390') await shot('sounds-item');
    await page.getByTestId('focus-next').click();
    await page.waitForTimeout(120);
  }
  check(listened >= 1, `${cfg.name}: a band 2 sounds round should include a hear-and-pick item`);
  log('sounds pack: the voice says the word to pick; say-it takes a rating');

  // Recording off: the learner's data is exactly as it was.
  await page.waitForTimeout(400);
  const afterOff = await learnerData(page);
  check(afterOff === before, `${cfg.name}: a class run with recording OFF changed the learner's data`);
  const allSpoken = await page.evaluate(() => window.__spoken);
  check(allSpoken.every((s) => s.gesture), `${cfg.name}: speech started outside a user gesture`);

  // Recording on: the same kind of run is recorded.
  if (cfg.full !== false && cfg.name !== '932x430') {
    await page.evaluate(() => (location.hash = '#/focus'));
    await page.getByTestId('class-record').check();
    check(/on/i.test(await page.getByTestId('class-record-state').innerText()), `${cfg.name}: the switch state should read "on"`);
    await page.evaluate(() => (location.hash = '#/focus/talk/small-talk'));
    await page.getByTestId('talk-card').waitFor();
    await page.waitForTimeout(300); // let the screen register its keys
    await key('Space'); await key('Space'); await key('2'); // hesitated
    await page.getByTestId('talk-models').waitFor({ timeout: 2000 });
    await page.waitForTimeout(400);
    const afterOn = await learnerData(page);
    check(afterOn !== before && /small-talk/.test(afterOn), `${cfg.name}: with recording ON the talk attempt should be recorded`);
    log('recording on: the attempt is recorded');
  }

  // Leaving class view releases the wake lock.
  if (cfg.wake === 'ok') {
    await page.evaluate(() => (location.hash = '#/focus'));
    await page.getByTestId('focus-view-personal').click();
    await page.waitForTimeout(150);
    check((await page.evaluate(() => window.__wl.releases)) >= 1, `${cfg.name}: leaving class view should release the wake lock`);
  }
  // The phone view of the Focus home (for the report).
  if (cfg.name === '844x390') {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.evaluate(() => (location.hash = '#/focus'));
    await page.getByTestId('focus-home').waitFor();
    await page.screenshot({ path: path.join(SHOTS, 'phone-focus-home.png'), fullPage: false });
  }
  check(errors.length === 0, `${cfg.name}: page errors: ${errors.join(' | ')}`);
  await context.close();
}

const browser = await chromium.launch();
try {
  for (const cfg of RUNS) {
    console.log(`Class view at ${cfg.name}`);
    await runOne(browser, cfg);
  }
} catch (e) {
  failures.push(`crashed: ${e.message}`);
  console.log(`✗ ${e.stack ?? e.message}`);
} finally {
  await browser.close();
  server.kill();
}
if (failures.length) {
  console.log(`\n✗ Focus class view e2e failed (${failures.length}):\n - ${failures.join('\n - ')}`);
  process.exit(1);
}
console.log(`\n✓ Focus class view e2e passed at ${RUNS.map((r) => r.name).join(', ')}`);
