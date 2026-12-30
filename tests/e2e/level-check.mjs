// Level Check end to end on top of the built app, in the three learnt languages, with a voice on the device: the listening
// part (plays twice, words never shown), a level by skill with what to practise, a check left half done and carried on, the
// progress check against the last result, the checkpoint (reached and not yet), speaking and writing marked by a person, and
// no listening with no voice. offline-smoke.mjs has the plain runs with no voice. Screenshots with SHOTS_DIR.
// Usage: npm run build && node tests/e2e/level-check.mjs
import { createRequire } from 'node:module';
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';

const { chromium } = createRequire(import.meta.url)('playwright');
const PORT = 4195;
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
    value: { getVoices: () => voices, speaking: false, pending: false, cancel() {}, addEventListener() {}, removeEventListener() {}, speak(u) { window.__said.push({ text: u.text, lang: u.lang }); } },
  });
}

const failures = [];
const check = (cond, msg) => {
  if (!cond) failures.push(msg);
  console.log(`  ${cond ? '✓' : '✗'} ${msg}`);
};
const vis = (loc) => loc.isVisible().catch(() => false);
const LEVELS = ['A1', 'A2', 'B1', 'B2', 'C1'];

const browser = await chromium.launch();
let page;
try {
  const context = await browser.newContext({ serviceWorkers: 'block', viewport: { width: 390, height: 844 } });
  await context.addInitScript(initScript);
  page = await context.newPage();
  page.setDefaultTimeout(10000);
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

  /** The texts of some buttons, without the readings over the Japanese. */
  const plain = (loc) => loc.evaluateAll((els) => els.map((el) => { const c = el.cloneNode(true); c.querySelectorAll('rt, rp').forEach((x) => x.remove()); return c.textContent.trim(); }));

  let bank;
  const seen = [];
  /** Answer one question; `knows(item)` says right or wrong. Returns the item. */
  const step = async (knows) => {
    const q = page.getByTestId('lc-question');
    await q.waitFor();
    const id = await q.getAttribute('data-item');
    const item = bank.items.find((x) => x.id === id);
    if (!item) throw new Error(`question ${id} is not in the bank`);
    seen.push(id);
    const right = knows(item);
    if (item.kind === 'order') {
      if (!right) await page.getByTestId('lc-unsure').click();
      else {
        for (const w of item.order[0].split(' ').filter(Boolean)) {
          const texts = await plain(page.getByTestId('lc-tile'));
          const free = await page.getByTestId('lc-tile').evaluateAll((els) => els.map((el) => !el.disabled));
          await page.getByTestId('lc-tile').nth(texts.findIndex((x, i) => x === w && free[i])).click();
        }
        await page.getByTestId('lc-order-done').click();
      }
    } else {
      const texts = await plain(page.getByTestId('lc-option'));
      const at = texts.indexOf(item.options[right ? 0 : 1]);
      if (at < 0) throw new Error(`${id}: option not on screen: ${texts.join(' | ')}`);
      await page.getByTestId('lc-option').nth(at).click();
    }
    // Whichever comes next: "did you know it?", another question, or the result.
    await page.waitForFunction((was) => document.querySelector('[data-testid=lc-sure], [data-testid=lc-result]') || document.querySelector('[data-testid=lc-question]')?.getAttribute('data-item') !== was, id);
    if (await vis(page.getByTestId('lc-sure'))) {
      await page.getByTestId('lc-knew').click();
      await page.waitForFunction((was) => document.querySelector('[data-testid=lc-result]') || (document.querySelector('[data-testid=lc-question]') && document.querySelector('[data-testid=lc-question]').getAttribute('data-item') !== was), id);
    }
    return item;
  };
  const finish = async (knows) => {
    const items = [];
    for (let i = 0; i < 100 && !(await vis(page.getByTestId('lc-result'))); i++) items.push(await step(knows));
    await page.getByTestId('lc-result').waitFor();
    return items;
  };
  const upTo = (level) => (item) => LEVELS.indexOf(item.level) <= LEVELS.indexOf(level);
  const start = async (purpose, length, aim) => {
    await go('#/');
    await page.getByTestId('home-levelcheck').waitFor();
    await go('#/check');
    await page.getByTestId(`lc-purpose-${purpose}`).click();
    await page.getByTestId(`lc-length-${length}`).click();
    if (aim) await page.getByTestId(`lc-aim-${aim}`).click();
    if (purpose === 'place') await page.getByTestId('lc-skip-warmup').click();
    else await page.getByTestId('lc-start').click();
  };

  for (const [lang, n] of [['en', 0], ['ja', 1], ['ms', 2]]) {
    console.log(`Learning ${lang}`);
    await learn(n);
    bank = await page.evaluate((x) => fetch(`/content/${x}/levelcheck.json`).then((r) => r.json()), lang);
    await go('#/check');
    await page.getByTestId('lc-purpose-place').waitFor();
    check(await page.getByTestId('lc-purpose-review').isDisabled(), 'no progress check before a first result');
    await shot(`lc-${lang}-start`);

    // ---------- Find my level: quick, with listening; left half done and carried on
    await start('place', 'quick');
    let heard = null;
    for (let i = 0; i < 12 && !heard; i++) {
      await page.getByTestId('lc-question').waitFor();
      if (!(await vis(page.getByTestId('lc-play')))) { await step(upTo('B1')); continue; }
      const id = await page.getByTestId('lc-question').getAttribute('data-item');
      heard = bank.items.find((x) => x.id === id);
      await page.evaluate(() => window.__said.splice(0));
      await page.getByTestId('lc-play').click();
      const said = await page.evaluate(() => window.__said.map((x) => x.text).join(' '));
      check(said.includes(heard.script[0].text.slice(0, 6)), 'listening: the voice reads the script');
      const shown = await page.getByTestId('lc-question').innerText();
      check(!heard.script.some((l) => shown.includes(l.text)), 'listening: the words are not shown');
      await page.getByTestId('lc-play').click();
      check(await page.getByTestId('lc-play').isDisabled(), 'listening: twice at most');
      await shot(`lc-${lang}-listening`);
    }
    check(!!heard, 'the quick check has a listening part');
    const before = seen.length;
    await page.reload();
    await go('#/check');
    await page.getByTestId('lc-resume').click();
    await page.getByTestId('lc-question').waitFor();
    check(await vis(page.getByTestId('lc-play')), `after a reload the check carries on where it was left (${before} answers)`);
    await finish(upTo('B1'));
    check((await page.getByTestId('lc-overall').innerText()) === 'B1', 'someone who knows everything up to B1 is placed at B1');
    check((await page.getByTestId('lc-profile').innerText()).includes('Not in the Quick check'), 'the profile says reading was not in it');
    check(/estimate/.test(await page.getByTestId('lc-honest').innerText()), 'the result says it is an estimate');
    check((await page.getByTestId('lc-ideas').locator('a').count()) > 0, 'the next step up has places to practise');
    check(!(await vis(page.getByTestId('lc-since'))), 'nothing to compare with yet');
    await shot(`lc-${lang}-result`);
    const first = [...seen];

    // ---------- Check my progress: other questions, compared with the last result
    if (lang === 'en') {
      await start('review', 'quick');
      seen.length = 0;
      await finish(() => true);
      check(!seen.some((id) => first.includes(id)), 'the progress check asks none of the last check\'s questions');
      const since = page.getByTestId('lc-since');
      check((await since.locator('[data-change=up]').count()) >= 1, 'a clear rise shows as up');
      await shot(`lc-${lang}-progress`);
    }

    // ---------- Ended early: the result says that it is little more than a guess
    if (lang === 'ms') {
      await start('place', 'quick');
      await step(() => false);
      for (let i = 0; i < 5 && !(await vis(page.getByTestId('lc-result'))); i++) {
        const was = await page.getByTestId('lc-question').getAttribute('data-item');
        await page.getByTestId('lc-too-hard').click();
        await page.waitForFunction((x) => document.querySelector('[data-testid=lc-result]') || document.querySelector('[data-testid=lc-question]')?.getAttribute('data-item') !== x, was);
      }
      await page.getByTestId('lc-result').waitFor();
      check(/only 1 questions?/.test(await page.getByTestId('lc-few').innerText()), 'a check ended early says that its level is little more than a guess');
      check((await page.locator('[data-skill=listening]').innerText()).includes('Not answered'), 'a part given up reads as not answered');
      await shot('lc-ended-early');
    }

    // ---------- Checkpoint
    await start('checkpoint', 'quick', 'A2');
    seen.length = 0;
    const items = await finish(() => true);
    check(items.length === 16 && items.every((x) => x.level === 'A2'), 'a quick checkpoint asks 16 questions, all at its level');
    check(['words', 'reading', 'listening', 'situations'].every((k) => items.filter((x) => x.skill === k).length === 4), 'four from each part');
    check((await page.getByTestId('lc-verdict').getAttribute('data-verdict')) === 'reached', 'all right: the level is reached');
    await shot(`lc-${lang}-checkpoint`);
    if (lang === 'en') {
      await start('checkpoint', 'quick', 'B2');
      await finish(() => false);
      check((await page.getByTestId('lc-verdict').getAttribute('data-verdict')) === 'notyet', 'all wrong: not yet');
      check((await page.getByTestId('lc-ideas').locator('[data-idea]').count()) >= 3, 'and what was missed is listed with practice');

      // Speaking and writing, marked by a person.
      await page.getByTestId('lc-task-open').click();
      await page.getByTestId('lc-task-writing').click();
      await page.locator('.lc-text textarea').fill('A short report about a problem at work.');
      check(await page.getByTestId('lc-task-save').isDisabled(), 'the marks save only when all four are given');
      for (let i = 0; i < 4; i++) await page.locator('.lc-marks li').nth(i).getByTestId(i < 2 ? 'lc-mark-2' : 'lc-mark-1').click();
      await shot('lc-task');
      await page.getByTestId('lc-task-save').click();
      check((await page.getByTestId('lc-task-result').getAttribute('data-shown')) === 'true', '6 of 8 and no "not yet": shown at the level');
      await go('#/');
      check(/Last checkpoint: B2, not yet/.test(await page.getByTestId('home-levelcheck').innerText()), 'Home shows the last checkpoint');
      await go('#/progress');
      await page.locator('.screen').first().waitFor();
      const prog = await page.locator('main, #app').first().innerText();
      check(!/below A1/.test(prog), 'a checkpoint does not change the level in My progress');
    }
  }

  // ---------- No voice: listening is left out, and it is said so
  await page.evaluate(() => sessionStorage.setItem('novoice', '1'));
  await page.reload();
  await learn(0);
  bank = await page.evaluate(() => fetch('/content/en/levelcheck.json').then((r) => r.json()));
  await go('#/check');
  await page.getByTestId('lc-no-voice').waitFor();
  await start('checkpoint', 'quick', 'A1');
  const quiet = await finish(() => true);
  check(quiet.length === 12 && !quiet.some((x) => x.skill === 'listening'), 'no voice: three parts, no listening');
  check((await page.getByTestId('lc-profile').innerText()).includes('no sound'), 'and the result says it was not checked');

  check(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1), 'nothing is wider than the phone');
  check(errors.length === 0, `no page errors (${errors.join(' | ')})`);
} catch (e) {
  fs.mkdirSync('test-results', { recursive: true });
  await page?.screenshot({ path: 'test-results/level-check-failure.png', fullPage: true }).catch(() => {});
  throw e;
} finally {
  await browser.close();
  server.kill();
}
if (failures.length) {
  console.log(`\n${failures.length} failed`);
  process.exit(1);
}
console.log('\nlevel check: all passed');
