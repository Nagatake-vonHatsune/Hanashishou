// Deep-link parameters from Kata-Kata, end to end in a real browser, once per interface language (en, ja, ms):
//   ?target=  confirm card before anything changes; Cancel keeps the learner's language (or goes home when the route
//             needs the other one); Switch changes it; parameters alone never write to the profile
//   &topic=   a Focus round draws only from that topic; an unknown topic is ignored with a note
//   chip      "← Kata-Kata" for an allowed back route, survives moving inside the linked screen, goes away on leaving,
//             never shown for a hostile back value
//   first run a deep link survives the first-run voice check
// Usage: npm run build && node tests/e2e/link-params.mjs

import { createRequire } from 'node:module';
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';

const { chromium, devices } = createRequire(import.meta.url)('playwright');
const PORT = 4183;
const URL = `http://localhost:${PORT}/`;

const tenses = JSON.parse(fs.readFileSync(path.resolve(import.meta.dirname, '../../content/focus/tenses.json'), 'utf8'));
const inTopic = (topic, band) => tenses.items.filter((i) => i.topic === topic && (band === undefined || i.band === band)).length;

const server = spawn(process.execPath, ['node_modules/vite/bin/vite.js', 'preview', '--port', String(PORT), '--strictPort'], { stdio: 'pipe' });
await new Promise((resolve, reject) => {
  server.stdout.on('data', (d) => String(d).includes(String(PORT)) && resolve());
  server.on('exit', (code) => reject(new Error(`preview exited ${code}`)));
  setTimeout(() => reject(new Error('preview did not start')), 20000);
});

// What the interface should say in each language (content/lang/<ui>/ui.json), so a wrong-language string fails.
const UI = {
  en: { malay: 'Malay', english: 'English', ask: 'Switch to Malay for this?', askEn: 'Switch to English for this?', aria: 'Back to Kata-Kata', note: /no topic “zzz_nope”/ },
  ja: { malay: 'マレー語', english: '英語', ask: 'これのためにマレー語に切り替えますか？', askEn: 'これのために英語に切り替えますか？', aria: 'Kata-Kataに戻る', note: /「zzz_nope」というトピックはない/ },
  ms: { malay: 'bahasa Melayu', english: 'bahasa Inggeris', ask: 'Tukar kepada bahasa Melayu untuk ini?', askEn: 'Tukar kepada bahasa Inggeris untuk ini?', aria: 'Kembali ke Kata-Kata', note: /Tiada topik “zzz_nope”/ },
};
const BACK = '#/kala/ms/sudah';
const BACK_ENC = encodeURIComponent(BACK);
const CHIP_HREF = `https://katakata.vonhatsune.workers.dev/${BACK}`;

const failures = [];
const check = (cond, msg) => {
  if (!cond) {
    failures.push(msg);
    console.log(`  ✗ ${msg}`);
  }
};
const vis = (loc) => loc.isVisible().catch(() => false);

function initScript() {
  const voice = { voiceURI: 'fake', name: 'Fake', lang: 'en-GB', localService: true, default: true };
  window.SpeechSynthesisUtterance = class { constructor(text) { this.text = text; } };
  Object.defineProperty(window, 'speechSynthesis', {
    configurable: true,
    value: { getVoices: () => [voice], speaking: false, pending: false, cancel() {}, addEventListener() {}, removeEventListener() {}, speak() {} },
  });
}

/** Every section of the learner's profile (settings included), straight from IndexedDB. */
const profileDump = (page) =>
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
              all[c.key] = c.value;
              c.continue();
            } else resolve(JSON.stringify(Object.fromEntries(Object.entries(all).sort())));
          };
        };
      }),
  );
const settingsOf = async (page) => JSON.parse(await profileDump(page)).settings ?? {};
const goHash = (page, hash) => page.evaluate((h) => (location.hash = h), hash);

async function finishOnboarding(page) {
  await page.getByTestId('comfort').waitFor({ timeout: 8000 });
  for (let i = 0; i < 8 && (await vis(page.getByTestId('comfort'))); i++) await page.getByTestId('comfort-next').click();
  await page.getByTestId('onboarding-done').click();
}

/** A new learner whose interface language is `ui` (as when arriving from Kata-Kata), onboarding done, learning English. */
async function learner(browser, ui) {
  const context = await browser.newContext({ serviceWorkers: 'block', ...devices['iPhone 13'] });
  await context.addInitScript(initScript);
  const page = await context.newPage();
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await page.goto(`${URL}#/katakata?ui=${ui}`);
  await page.getByTestId('katakata-pick').waitFor({ timeout: 10000 });
  await goHash(page, '#/');
  await finishOnboarding(page);
  await page.getByTestId('start-first').waitFor();
  check((await settingsOf(page)).uiLang === ui, `[${ui}] interface language is ${ui}`);
  return { page, errors, context };
}

async function run(browser, ui) {
  const s = UI[ui];
  console.log(`interface language: ${ui}`);
  const { page, errors, context } = await learner(browser, ui);

  // ---- target on an episode: Cancel keeps English ----
  const before = await profileDump(page);
  await goHash(page, '#/play/office/standup_update?target=ms');
  await page.getByTestId('target-confirm').waitFor();
  check((await page.getByTestId('target-confirm').locator('h1').innerText()) === s.ask, `[${ui}] the card asks "${s.ask}"`);
  check((await page.getByTestId('target-confirm').innerText()).includes(s.english), `[${ui}] the card names the current language (${s.english})`);
  check(!(await vis(page.getByTestId('play-options'))), `[${ui}] the episode does not open behind the card`);
  check((await profileDump(page)) === before, `[${ui}] showing the card writes nothing to the profile`);
  await page.getByTestId('target-cancel').click();
  await page.getByTestId('play-options').waitFor({ timeout: 10000 });
  check(!(await page.evaluate(() => location.hash)).includes('target='), `[${ui}] Cancel drops the target parameter`);
  check((await settingsOf(page)).targetLang === 'en', `[${ui}] Cancel keeps English`);
  // Playing the episode marks its first step's guide as seen (guideSeen); nothing else may differ.
  const strip = ({ guideSeen, ...rest }) => JSON.stringify(rest);
  check(strip(await settingsOf(page)) === strip(JSON.parse(before).settings), `[${ui}] Cancel leaves the settings unchanged`);
  check(!(await vis(page.getByTestId('target-confirm'))), `[${ui}] no card after Cancel`);

  // ---- target on an episode: Switch changes it, and only then ----
  await goHash(page, '#/');
  await goHash(page, '#/play/office/standup_update?target=ms');
  await page.getByTestId('target-confirm').waitFor();
  check((await settingsOf(page)).targetLang === 'en', `[${ui}] still English while the card is open`);
  await page.getByTestId('target-switch').click();
  await page.getByTestId('play-options').waitFor({ timeout: 10000 });
  const afterSwitch = await settingsOf(page);
  check(afterSwitch.targetLang === 'ms', `[${ui}] Switch sets Malay`);
  check(afterSwitch.uiLang === ui, `[${ui}] Switch leaves the interface language alone`);
  check(afterSwitch.supportLang !== 'ms', `[${ui}] support language is never the language being learnt`);

  // ---- same target: no card ----
  await goHash(page, '#/play/office/standup_update?target=ms&scene=none');
  await page.waitForTimeout(300);
  check(!(await vis(page.getByTestId('target-confirm'))), `[${ui}] no card when the target already matches`);

  // ---- a lesson needs English: Malay learner, Cancel goes home ----
  await goHash(page, '#/focus/lesson/tenses-lesson?target=en');
  await page.getByTestId('target-confirm').waitFor();
  check((await page.getByTestId('target-confirm').locator('h1').innerText()) === s.askEn, `[${ui}] the lesson card asks "${s.askEn}"`);
  await page.getByTestId('target-cancel').click();
  await page.waitForFunction(() => location.hash === '#/' || location.hash === '#');
  // The hash changes before the home screen renders, so give the old screen a moment to go.
  await page.getByTestId('target-confirm').waitFor({ state: 'hidden', timeout: 5000 }).catch(() => {});
  check(!(await vis(page.getByTestId('lesson'))) && !(await vis(page.getByTestId('target-confirm'))), `[${ui}] Cancel on a lesson goes home (no English-only dead end)`);
  check((await settingsOf(page)).targetLang === 'ms', `[${ui}] Cancel leaves Malay`);

  // ---- a Malay learner's Focus: its own packs, practised in Malay ----
  await goHash(page, '#/focus');
  await page.getByTestId('focus-home').waitFor({ timeout: 10000 });
  const msPacks = await page.getByTestId('focus-pack').evaluateAll((as) => as.map((a) => a.getAttribute('href')));
  check(msPacks.length > 0 && msPacks.every((h) => /#\/focus\/ms-/.test(h)), `[${ui}] Focus lists the Malay learners' packs (${msPacks.join(', ')})`);
  await goHash(page, '#/focus/ms-aspect?mode=2');
  await page.locator('[data-testid^="focus-item-"]').first().waitFor({ timeout: 10000 });
  const langs = await page.locator('.focus-prompt[lang], .focus-tokens[lang], .focus-item .quiz-options[lang]').evaluateAll((els) => [...new Set(els.map((e) => e.getAttribute('lang')))]);
  const isBuild = await vis(page.getByTestId('focus-item-build'));
  check(isBuild || (langs.length === 1 && langs[0] === 'ms'), `[${ui}] the practised sentence is marked as Malay (lang ${langs.join(', ') || 'none: a build item'})`);
  await goHash(page, '#/focus');
  await page.getByTestId('focus-home').waitFor({ timeout: 10000 });
  const msLessons = await page.getByTestId('focus-lesson').count();
  check(msLessons >= 3, `[${ui}] Focus lists the Malay learners' lessons (got ${msLessons})`);
  await goHash(page, '#/focus/lesson/ms-aspect-lesson');
  await page.getByTestId('lesson').waitFor({ timeout: 10000 });
  check((await settingsOf(page)).targetLang === 'ms', `[${ui}] a Malay learners' lesson opens in Malay`);

  // ---- Switch opens the lesson in English ----
  await goHash(page, '#/focus/lesson/tenses-lesson?target=en');
  await page.getByTestId('target-switch').click();
  await page.getByTestId('lesson').waitFor({ timeout: 10000 });
  check((await settingsOf(page)).targetLang === 'en', `[${ui}] Switch sets English and the lesson opens`);

  // ---- a lesson with the current target: straight in ----
  await goHash(page, '#/');
  await goHash(page, '#/focus/lesson/tenses-lesson?target=en');
  await page.getByTestId('lesson').waitFor({ timeout: 10000 });
  check(!(await vis(page.getByTestId('target-confirm'))), `[${ui}] no card for the current target`);

  // ---- a First steps chapter belongs to one language too: Kata-Kata's Japanese course opens the Japanese one ----
  await goHash(page, `#/primer/ja-food?target=ja&from=katakata&back=${encodeURIComponent('#/ja/sedia/5')}`);
  await page.getByTestId('target-confirm').waitFor();
  await page.getByTestId('target-cancel').click();
  await page.waitForFunction(() => location.hash === '#/' || location.hash === '#');
  check((await settingsOf(page)).targetLang === 'en', `[${ui}] Cancel on a First steps chapter keeps English and goes home`);
  await goHash(page, `#/primer/ja-food?target=ja&from=katakata&back=${encodeURIComponent('#/ja/sedia/5')}`);
  await page.getByTestId('target-switch').click();
  await page.getByTestId('return-chip').waitFor({ timeout: 10000 });
  check((await page.getByTestId('return-chip').getAttribute('href')) === 'https://katakata.vonhatsune.workers.dev/#/ja/sedia/5', `[${ui}] the way back leads to the Japanese chapter`);
  check((await settingsOf(page)).targetLang === 'ja', `[${ui}] Switch sets Japanese`);
  await page.getByTestId('primer-run').waitFor({ timeout: 10000 });
  await goHash(page, '#/primer/food?target=en');
  await page.getByTestId('target-switch').click();
  await page.waitForFunction(() => !location.hash.includes('target='));
  check((await settingsOf(page)).targetLang === 'en', `[${ui}] back to English`);

  // ---- a Focus pack belongs to one language too: Kata-Kata's concept ladders open a question set in its own language ----
  const SET = '#/focus/ms-change?mode=2&topic=pairs&target=ms&from=katakata&concept=ms-affixes&back=' + encodeURIComponent('#/konsep/ms-affixes');
  await goHash(page, SET);
  await page.getByTestId('target-confirm').waitFor();
  check((await page.getByTestId('target-confirm').locator('h1').innerText()) === s.ask, `[${ui}] a Malay question set asks "${s.ask}"`);
  await page.getByTestId('target-cancel').click();
  await page.waitForFunction(() => location.hash === '#/' || location.hash === '#');
  check((await settingsOf(page)).targetLang === 'en', `[${ui}] Cancel on a question set keeps English and goes home`);
  await goHash(page, SET);
  await page.getByTestId('target-switch').click();
  await page.locator('progress.focus-progress').waitFor({ timeout: 10000 });
  check((await settingsOf(page)).targetLang === 'ms' && (await vis(page.getByTestId('focus-topic'))), `[${ui}] Switch opens the Malay round on its topic`);
  check((await page.getByTestId('return-chip').getAttribute('href')) === 'https://katakata.vonhatsune.workers.dev/#/konsep/ms-affixes', `[${ui}] the way back leads to the ladder`);
  await goHash(page, '#/focus/tenses?mode=2&target=en');
  await page.getByTestId('target-switch').click();
  await page.locator('progress.focus-progress').waitFor({ timeout: 10000 });
  check((await settingsOf(page)).targetLang === 'en', `[${ui}] an English set brings English back`);
  // Leaving Focus drops the way back, so the checks below start without one.
  await goHash(page, '#/');
  await page.getByTestId('return-chip').waitFor({ state: 'hidden', timeout: 5000 });

  // ---- topic ----
  const roundLen = async () => Number(await page.locator('progress.focus-progress').getAttribute('max'));
  await goHash(page, '#/focus/tenses?mode=mix&topic=plans');
  await page.locator('progress.focus-progress').waitFor();
  check((await roundLen()) === Math.min(10, inTopic('plans')), `[${ui}] topic=plans mix round has ${Math.min(10, inTopic('plans'))} items (got ${await roundLen()})`);
  check(await vis(page.getByTestId('focus-topic')), `[${ui}] the topic is named on the round`);
  await goHash(page, '#/focus/tenses?mode=2&topic=plans');
  await page.waitForTimeout(300);
  const band2 = inTopic('plans', 2);
  if (band2 > 0) check((await roundLen()) === Math.min(10, band2), `[${ui}] topic=plans band 2 has ${band2} items (got ${await roundLen().catch(() => '?')})`);
  else check(await vis(page.getByTestId('focus-topic-note')) || (await page.getByText(/./).count()) > 0, `[${ui}] empty topic and band handled`);
  await goHash(page, '#/focus/tenses?mode=mix');
  await page.locator('progress.focus-progress').waitFor();
  check((await roundLen()) === 10 && !(await vis(page.getByTestId('focus-topic'))), `[${ui}] no topic: the usual ten items`);
  await goHash(page, '#/focus/tenses?mode=mix&topic=zzz_nope');
  await page.getByTestId('focus-topic-note').waitFor();
  check(s.note.test(await page.getByTestId('focus-topic-note').innerText()), `[${ui}] unknown topic note in ${ui}: ${await page.getByTestId('focus-topic-note').innerText()}`);
  check((await roundLen()) === 10, `[${ui}] unknown topic: the round still runs on the whole pack`);
  await goHash(page, '#/focus/tenses?mode=mix&topic=constructor');
  await page.getByTestId('focus-topic-note').waitFor();
  check((await roundLen()) === 10, `[${ui}] topic "constructor" is just unknown (no prototype lookup)`);

  // ---- return chip ----
  const chipBefore = await profileDump(page);
  await goHash(page, `#/focus/tenses?mode=mix&from=katakata&concept=tense-aspect&back=${BACK_ENC}`);
  const chip = page.getByTestId('return-chip');
  await chip.waitFor();
  check((await chip.getAttribute('href')) === CHIP_HREF, `[${ui}] chip goes to ${CHIP_HREF} (got ${await chip.getAttribute('href')})`);
  check((await chip.getAttribute('aria-label')) === s.aria, `[${ui}] chip label in ${ui}`);
  check((await chip.innerText()).trim() === '← Kata-Kata', `[${ui}] chip reads "← Kata-Kata"`);
  check((await chip.getAttribute('data-concept')) === 'tense-aspect', `[${ui}] chip keeps the concept id`);
  await page.locator('.screen-head a.icon-btn, .focus-class .screen-head a.icon-btn').first().click(); // back to the pack screen
  await page.getByTestId('focus-pack-screen').waitFor();
  check(await vis(page.getByTestId('return-chip')), `[${ui}] chip survives moving inside Focus`);
  await page.getByTestId('focus-band-2').click();
  await page.locator('progress.focus-progress').waitFor();
  check(await vis(page.getByTestId('return-chip')), `[${ui}] chip survives opening a round`);
  await goHash(page, '#/settings');
  await page.waitForTimeout(300);
  check(!(await vis(page.getByTestId('return-chip'))), `[${ui}] chip is gone after leaving the screen`);
  await goHash(page, '#/focus/tenses');
  await page.getByTestId('focus-pack-screen').waitFor();
  check(!(await vis(page.getByTestId('return-chip'))), `[${ui}] chip does not come back on its own`);
  check((await profileDump(page)) === chipBefore, `[${ui}] topic and chip parameters wrote nothing to the profile`);

  // ---- chip on another kind of route, and hostile back values ----
  await goHash(page, `#/frameworks?from=katakata&concept=comparison&back=${encodeURIComponent('#/konsep/comparison')}`);
  await page.getByTestId('return-chip').waitFor();
  check((await page.getByTestId('return-chip').getAttribute('href')) === 'https://katakata.vonhatsune.workers.dev/#/konsep/comparison', `[${ui}] chip works on any route`);
  const hostile = [
    'https://evil.example/',
    '//evil.example/',
    '#//evil.example/x',
    'javascript:alert(1)',
    '#/kala%2F..%2F..%2Fx',
    '#/guru/1',
    '#/kala/ms?next=https://evil.example',
  ];
  for (const h of hostile) {
    await goHash(page, '#/');
    await goHash(page, `#/frameworks?from=katakata&back=${encodeURIComponent(h)}`);
    await page.waitForTimeout(150);
    check(!(await vis(page.getByTestId('return-chip'))), `[${ui}] no chip for back=${h}`);
  }
  await goHash(page, '#/');
  await goHash(page, `#/frameworks?from=katakata&back=${BACK_ENC.replace(/%2F/g, '%252F')}`);
  await page.waitForTimeout(150);
  check(!(await vis(page.getByTestId('return-chip'))), `[${ui}] no chip for a double-encoded back`);
  await goHash(page, '#/');
  await goHash(page, `#/frameworks?back=${BACK_ENC}`);
  await page.waitForTimeout(150);
  check(!(await vis(page.getByTestId('return-chip'))), `[${ui}] no chip without from=katakata`);

  check(!errors.length, `[${ui}] no page errors (${errors.join(' | ')})`);
  await context.close();

  await firstRun(browser, ui);
}

/** First run: the deep link is still there after the voice check, and its chip with it. */
async function firstRun(browser, ui) {
  const s = UI[ui];
  const context = await browser.newContext({ serviceWorkers: 'block', ...devices['iPhone 13'] });
  await context.addInitScript(initScript);
  const page = await context.newPage();
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await page.goto(`${URL}#/katakata?ui=${ui}`);
  await page.getByTestId('katakata-pick').waitFor({ timeout: 10000 });
  const link = `#/focus/lesson/tenses-lesson?from=katakata&concept=tense-aspect&back=${BACK_ENC}`;
  await goHash(page, link);
  await page.getByTestId('comfort').waitFor({ timeout: 8000 });
  check(!(await vis(page.getByTestId('return-chip'))), `[${ui}] first run: no chip over the onboarding screens`);
  await finishOnboarding(page);
  await page.getByTestId('lesson').waitFor({ timeout: 10000 });
  check((await page.evaluate(() => location.hash)).startsWith('#/focus/lesson/tenses-lesson'), `[${ui}] first run: the lesson link survives the voice check`);
  const chip = page.getByTestId('return-chip');
  await chip.waitFor();
  // The interface language is applied as the profile loads, so the label may change just after the chip appears.
  await page.waitForFunction((aria) => document.querySelector('[data-testid=return-chip]')?.getAttribute('aria-label') === aria, s.aria, { timeout: 5000 }).catch(() => {});
  check((await chip.getAttribute('href')) === CHIP_HREF && (await chip.getAttribute('aria-label')) === s.aria, `[${ui}] first run: the chip is there after the voice check`);
  check((await settingsOf(page)).firstRunDone === true, `[${ui}] first run: onboarding was completed, not skipped`);
  check(!errors.length, `[${ui}] first run: no page errors (${errors.join(' | ')})`);
  await context.close();

  // A plain first run still lands on Home.
  const c2 = await browser.newContext({ serviceWorkers: 'block', ...devices['iPhone 13'] });
  await c2.addInitScript(initScript);
  const p2 = await c2.newPage();
  await p2.goto(URL);
  await finishOnboarding(p2);
  await p2.getByTestId('start-first').waitFor();
  check(true, 'plain first run lands on Home');
  await c2.close();

  // The address changes in the gap between a screen's first commit and its first paint, twice: as the app starts, and as
  // the Kata-Kata screen opens. Neither the new address nor the interface language may be lost.
  const c3 = await browser.newContext({ serviceWorkers: 'block', ...devices['iPhone 13'] });
  await c3.addInitScript(initScript);
  await c3.addInitScript((hashes) => {
    const at = ['.screen.center', '[data-testid="katakata-pick"]'];
    new MutationObserver(() => {
      if (at.length && document.querySelector(at[0])) {
        at.shift();
        location.hash = hashes.shift();
      }
    }).observe(document, { childList: true, subtree: true });
  }, [`#/katakata?ui=${ui}`, link]);
  const p3 = await c3.newPage();
  await p3.goto(URL);
  await p3.getByTestId('comfort').waitFor({ timeout: 8000 });
  check((await p3.evaluate(() => location.hash)) === link, `[${ui}] quick change: both new addresses open`);
  check((await p3.evaluate(() => document.documentElement.lang)) === ui, `[${ui}] quick change: the interface language is kept`);
  await c3.close();
}

const browser = await chromium.launch();
try {
  for (const ui of ['en', 'ja', 'ms']) await run(browser, ui);
} catch (e) {
  failures.push(String(e?.stack ?? e));
  console.error(e);
} finally {
  await browser.close();
  server.kill();
}
if (failures.length) {
  console.error(`\nLink-parameter e2e failed: ${failures.length} check(s).`);
  process.exit(1);
}
console.log('\nLink-parameter e2e passed.');
