// Exam practice in the three learnt languages, end to end on top of the built app: the Home tile and both sections, a reading
// part with readings over the Japanese, a listening part in practice (plays, slow, the words, letters until answered), the
// timed listening test (plays once, no words, results and review), the mixed test, the full mock (start, pause, leave the app,
// carry on, listening then reading, results), and listening with no voice on the device.
// Screenshots with SHOTS_DIR.
// Usage: npm run build && node tests/e2e/exam.mjs
import { createRequire } from 'node:module';
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';

const { chromium } = createRequire(import.meta.url)('playwright');
const PORT = 4188;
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
  const voices = sessionStorage.getItem('novoice') ? [] : ['en-US', 'ja-JP', 'ms-MY'].map((lang) => ({ voiceURI: `fake-${lang}`, name: `Fake ${lang}`, lang, localService: true, default: lang === 'en-US' }));
  Object.defineProperty(window, 'speechSynthesis', {
    configurable: true,
    value: { getVoices: () => voices, speaking: false, pending: false, cancel() {}, addEventListener() {}, removeEventListener() {}, speak(u) { window.__said.push({ text: u.text, lang: u.lang, rate: u.rate, pitch: u.pitch }); } },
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

  const said = () => page.evaluate(() => window.__said.splice(0));
  const answerSet = async (right = true) => {
    const qs = page.getByTestId('exam-question');
    for (let i = 0; i < (await qs.count()); i++) await qs.nth(i).locator(right ? '[data-testid=exam-option][data-right]' : '[data-testid=exam-option]:not([data-right])').first().click();
  };
  const onward = async () => {
    if (await vis(page.getByTestId('exam-next'))) await page.getByTestId('exam-next').click();
    else await page.getByTestId('exam-finish').click();
  };

  for (const [lang, n] of [['en', 0], ['ja', 1], ['ms', 2]]) {
    console.log(`Learning ${lang}`);
    await learn(n);
    await go('#/');
    await page.getByTestId('home-exam').click();
    await page.getByTestId('exam-disclaimer').waitFor({ timeout: 8000 });
    for (const k of ['5', '6', '7', 'mini', '1', '2', '3', '4', 'listen']) check(await vis(page.getByTestId(`exam-kind-${k}`)), `[${lang}] exam practice offers ${k}`);
    const home = await page.getByTestId('exam-home').innerText();
    check(/TOEIC/.test(home) === (lang === 'en'), `[${lang}] ${lang === 'en' ? 'names the test it follows' : 'names no test'}`);
    check(!/exam\.[a-z]/.test(home), `[${lang}] every label has words`);
    await shot(`exam-${lang}-home`);

    // Reading
    await page.getByTestId('exam-kind-6').click();
    await page.getByTestId('exam-set').waitFor();
    check((await page.locator('.exam-doc').getAttribute('lang')) === lang, `[${lang}] the text is in the language being learnt`);
    if (lang === 'ja') check((await page.locator('.exam-doc ruby').count()) > 3, '[ja] readings show over the kanji');
    await answerSet();
    check((await page.getByTestId('exam-feedback').count()) === 4, `[${lang}] each answer gets its reason`);
    await shot(`exam-${lang}-text`);

    // A picture and four spoken sentences: the picture loads, the letters stand for what is heard, the words come on request
    await go('#/exam/1?mode=practice');
    await page.locator('[data-testid=exam-set][data-part="1"]').waitFor();
    const photo = page.getByTestId('exam-photo');
    await photo.evaluate((img) => img.complete || new Promise((r) => (img.onload = img.onerror = r)));
    check(await photo.evaluate((img) => img.naturalWidth === 960 && img.alt.length > 5), `[${lang}] the picture shows, with a description`);
    check((await photo.boundingBox()).y + (await photo.boundingBox()).height < 844, `[${lang}] and fits on the phone's screen`);
    await said();
    await page.getByTestId('exam-play').click();
    const four = await said();
    check(four.length === 4 && four.every((u) => u.lang.startsWith(lang)), `[${lang}] it plays four sentences`);
    check(/^\(A\)$/.test((await page.getByTestId('exam-option').first().innerText()).trim()), `[${lang}] which are only heard`);
    await page.getByTestId('exam-words').click();
    check((await page.locator('[data-testid=exam-script] p').count()) === 4, `[${lang}] until the words are asked for`);
    await shot(`exam-${lang}-photo`);
    await answerSet();
    check(!(await vis(page.getByTestId('exam-script'))) && (await page.getByTestId('exam-option').first().innerText()).length > 4, `[${lang}] and once it is answered the buttons show them`);

    // A short spoken question: letters until it is answered
    await go('#/exam/2?mode=practice');
    await page.getByTestId('exam-listen').waitFor();
    await said();
    check(/^\(A\)$/.test((await page.getByTestId('exam-option').first().innerText()).trim()), `[${lang}] the answers are only heard`);
    check(!(await vis(page.getByTestId('exam-script'))), `[${lang}] and the question is not written`);
    await page.getByTestId('exam-play').click();
    let heard = await said();
    check(heard.length === 4 && heard.every((u) => u.lang.startsWith(lang)), `[${lang}] it plays the question and three answers (${heard.map((u) => u.lang)})`);
    check(heard[0].pitch !== heard[1].pitch, `[${lang}] in two voices`);
    await page.getByTestId('exam-play-slow').click();
    const slow = await said();
    check(slow[0].rate < heard[0].rate, `[${lang}] and slower on request`);
    await answerSet();
    check(await vis(page.getByTestId('exam-script')), `[${lang}] the words show once it is answered`);
    check((await page.getByTestId('exam-option').first().innerText()).length > 4, `[${lang}] and so do the answers`);
    await shot(`exam-${lang}-respond`);

    // A conversation, with the words on request
    await go('#/exam/3?mode=practice');
    await page.locator('[data-testid=exam-set][data-part="3"]').waitFor();
    await page.getByTestId('exam-words').click();
    check((await page.locator('[data-testid=exam-script] strong').count()) >= 4, `[${lang}] a conversation can be read, line by line`);
    await answerSet(false);
    await shot(`exam-${lang}-conversation`);

    // The listening test: each recording once, no words, then the results
    await go('#/exam/listen?mode=timed');
    await page.getByTestId('exam-timer').waitFor();
    await said();
    await page.getByTestId('exam-play').click();
    check((await said()).length === 4 && (await page.getByTestId('exam-play').isDisabled()), `[${lang}] a timed recording plays once`);
    check(!(await vis(page.getByTestId('exam-words'))), `[${lang}] with no words to read`);
    await onward();
    await page.getByTestId('exam-back').click();
    check(await page.getByTestId('exam-play').isDisabled(), `[${lang}] and going back does not play it again`);
    for (let i = 0; i < 15 && !(await vis(page.getByTestId('exam-results'))); i++) {
      await answerSet(i !== 0);
      await onward();
    }
    await page.getByTestId('exam-score').waitFor();
    check((await page.getByTestId('exam-miss').count()) === 1 && (await vis(page.locator('[data-testid=exam-miss] [data-testid=exam-photo]'))), `[${lang}] the review shows the picture again`);
    check((await page.locator('.exam-parts li').count()) === 4, `[${lang}] and the four parts`);
    await page.getByTestId('next-go').waitFor({ timeout: 5000 }).catch(() => undefined);
    check((await vis(page.getByTestId('next-go'))) && (await page.locator('[data-testid=exam-results] .btn.primary').count()) === 1, `[${lang}] the results lead on with one main button (${await page.getByTestId('next-card').getAttribute('data-id').catch(() => 'none')})`);
    await shot(`exam-${lang}-results`);

    // The mixed test, then the slips in Redo
    await go('#/exam/mixed-20');
    await page.getByTestId('mixed-run').waitFor();
    check(await vis(page.getByTestId('exam-option').first()), `[${lang}] the mixed test opens`);
    await go('#/exam');
    await page.locator('.exam-history').waitFor();
    check((await page.locator('.exam-history li').count()) === 1, `[${lang}] recent results are this language's own`);
    await go('#/games/mistakes');

    // The full mock: started, paused, still there after the app is closed and opened, then finished early
    await go('#/exam');
    await page.getByTestId('exam-mock-open').click();
    await page.getByTestId('mock-intro').waitFor();
    const intro = await page.getByTestId('mock-intro').innerText();
    check(/TOEIC/.test(intro) === (lang === 'en') && !/[{}]|exam\.[a-z]/.test(intro), `[${lang}] the mock explains itself${lang === 'en' ? '' : ' and names no test'}`);
    await shot(`mock-${lang}-intro`);
    await page.getByTestId('mock-start').click();
    await page.getByTestId('mock-run').waitFor();
    check(/200/.test(await page.locator('.exam-bar').innerText()) && /^⏱ 4[45]:/.test(await page.getByTestId('exam-timer').innerText()), `[${lang}] 200 questions, 45 minutes for listening`);
    await said();
    await page.getByTestId('exam-play').click();
    check((await said()).length === 4 && (await page.getByTestId('exam-play').isDisabled()), `[${lang}] a recording plays once in the mock`);
    await page.getByTestId('exam-option').nth(2).click();
    await shot(`mock-${lang}-listening`);
    await page.getByTestId('exam-next').click();
    await page.getByTestId('mock-pause').click();
    await page.getByTestId('mock-paused').waitFor();
    check(/\b1\b/.test(await page.getByTestId('mock-left').innerText()), `[${lang}] a pause shows how far it has come`);
    await shot(`mock-${lang}-paused`);
    await page.waitForTimeout(400);
    await page.reload();
    await go('#/exam');
    await page.getByTestId('exam-mock-open').click();
    await page.getByTestId('mock-resume').click();
    await page.getByTestId('exam-back').click();
    check((await page.getByTestId('exam-option').nth(2).getAttribute('aria-pressed')) === 'true', `[${lang}] the answer is still there after the app is closed`);
    check(!(await page.getByTestId('exam-feedback').count()), `[${lang}] with no answer shown yet`);
    await page.getByTestId('mock-map').locator('summary').click();
    await page.getByTestId('mock-map').locator('button').last().click();
    check(await vis(page.getByTestId('mock-blanks')), `[${lang}] the end of listening counts the blanks`);
    await page.getByTestId('mock-listen-done').click();
    await page.getByTestId('mock-read').click();
    check((await page.getByTestId('mock-run').getAttribute('data-section')) === 'read' && /101/.test(await page.locator('.exam-bar').innerText()) && /^⏱ 7[45]:/.test(await page.getByTestId('exam-timer').innerText()), `[${lang}] reading starts at question 101 with 75 minutes`);
    await answerSet();
    await go('#/'); // left without pausing: the test waits
    await page.getByTestId('home-exam').click();
    await page.getByTestId('exam-mock-open').click();
    await page.getByTestId('mock-end').click();
    await page.getByTestId('mock-sure').click();
    await page.getByTestId('exam-score').waitFor();
    check((await page.getByTestId('mock-by-part').locator('li').count()) === 9, `[${lang}] results by section and by part`);
    check((await page.getByTestId('mixed-idea').count()) > 15, `[${lang}] and by idea`);
    check(await vis(page.getByTestId('mock-not-score')), `[${lang}] with the line that it is not an official score`);
    check((await page.getByTestId('mock-misses').count()) === 7, `[${lang}] the review is folded by part`);
    await page.getByTestId('mock-misses').first().locator('summary').click();
    // The page draws a part's questions once the fold has opened, a moment after the tap.
    const reviewed = await page.locator('[data-testid=mock-misses] [data-testid=exam-photo]').first().waitFor({ timeout: 5000 }).then(() => true, () => false);
    check(reviewed, `[${lang}] and opens`);
    await shot(`mock-${lang}-results`);
  }

  // ---------- No voice on the device: the words show, so the questions can be answered
  await page.evaluate(() => sessionStorage.setItem('novoice', '1'));
  await page.reload();
  await go('#/exam/4?mode=timed');
  await page.getByTestId('exam-no-voice').waitFor({ timeout: 8000 });
  check(await vis(page.getByTestId('exam-script')), 'with no voice the talk is written out');
  await go('#/exam/2?mode=practice');
  await page.locator('[data-testid=exam-set][data-part="2"]').waitFor();
  check((await page.getByTestId('exam-option').first().innerText()).length > 4, 'and the answers too');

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
console.log('\nexam practice: all passed');
