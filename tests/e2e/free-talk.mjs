// The free talk arena (Sam, 22 Dec 2026; SPEC 8.8), end to end on top of the built app at phone size: Home has the tile; the
// arena lists the places and who is there; a talk is set up, started by the partner or by the learner, and answered with an
// idea, a typed line, a question, a change of topic and "say that again"; saying goodbye ends it with a review; no help
// hides the lines. The prompt builder shows its whole text, takes the learner's own words, copies exactly what is shown and
// sends nothing: the script fails on any request to another site. Screenshots with SHOTS_DIR.
// Usage: npm run build && node tests/e2e/free-talk.mjs
import { createRequire } from 'node:module';
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';

const { chromium } = createRequire(import.meta.url)('playwright');
const PORT = 4187;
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
  if (!cond) {
    failures.push(msg);
    console.log(`  ✗ ${msg}`);
  } else console.log(`  ✓ ${msg}`);
};
const vis = (loc) => loc.isVisible().catch(() => false);

const browser = await chromium.launch();
try {
  const context = await browser.newContext({ serviceWorkers: 'block', viewport: { width: 390, height: 844 }, permissions: ['clipboard-read', 'clipboard-write'] });
  await context.addInitScript(initScript);
  const page = await context.newPage();
  const errors = [];
  const outside = [];
  page.on('pageerror', (e) => errors.push(e.message));
  page.on('request', (r) => !r.url().startsWith(URL) && !/^(data|blob):/.test(r.url()) && outside.push(r.url()));
  const shot = async (name, fullPage = true) => process.env.SHOTS_DIR && page.screenshot({ path: path.join(SHOTS, `free-talk-${name}.png`), fullPage });
  const fits = async (name) => check(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1), `${name}: nothing is wider than the phone`);
  await page.goto(URL);
  await page.getByTestId('comfort').waitFor({ timeout: 8000 });
  for (let i = 0; i < 8 && (await vis(page.getByTestId('comfort'))); i++) await page.getByTestId('comfort-next').click();
  await page.getByTestId('onboarding-done').click();
  await page.getByTestId('home-all').click();
  await page.getByTestId('start-first').waitFor();

  check(await vis(page.getByTestId('home-arena')), 'Home has the Free talk tile');
  await page.getByTestId('home-arena').click();
  await page.getByTestId('arena-place').first().waitFor();
  const places = await page.getByTestId('arena-place').count();
  const partners = await page.getByTestId('arena-partner').count();
  check(places >= 12 && partners >= 28, `the arena lists ${places} places and ${partners} partners`);
  check((await page.locator('[data-testid=arena-place][data-id=mamak] [data-testid=arena-partner]').count()) === 4, 'four people to talk to at the mamak');
  await shot('places');
  await fits('places');
  await page.getByTestId('arena-kind-work').click();
  const atWork = await page.getByTestId('arena-partner').count();
  check(atWork >= 4 && atWork < partners, `the list can show only people from work (${atWork})`);
  await page.getByTestId('arena-surprise').click();
  await page.getByTestId('arena-setup').waitFor();
  check(await vis(page.getByTestId('arena-goals')), '"Choose someone for me" opens a set-up, with something to try');
  await page.goto(`${URL}#/arena`);
  await page.getByTestId('arena-kind-all').click();
  check((await page.getByTestId('arena-partner').count()) === partners, 'and everyone is back with one tap');

  // The waiter starts.
  await page.locator('[data-testid=arena-partner][data-id="mamak/staff"]').click();
  await page.getByTestId('arena-setup').waitFor();
  await page.getByTestId('arena-starts-them').click();
  await page.getByTestId('aid-full').click();
  await shot('setup');
  await fits('set-up');
  await page.getByTestId('arena-start').click();
  await page.getByTestId('arena-talk').waitFor();
  const them = page.getByTestId('arena-them');
  const ideas = page.getByTestId('arena-idea');
  check((await them.count()) === 1, 'the waiter speaks first');
  check((await ideas.count()) >= 2, 'there is more than one thing to say');
  await shot('talk-full');
  await fits('talk');

  await ideas.first().click();
  check((await them.count()) === 2 && (await page.locator('.msg.me').count()) === 1, 'saying an idea gets an answer');
  await page.getByTestId('arena-tool-repeat').click();
  check((await them.count()) === 3, '"Say that again" gets the line again');
  await page.getByTestId('arena-input').fill('sorry, how long will it take?');
  await page.getByTestId('arena-send').click();
  check((await them.count()) === 4, 'a typed line gets an answer');
  check((await page.locator('.msg.me').last().innerText()).includes('how long will it take'), "the learner's own line is in the talk");
  const topic = page.getByTestId('arena-tool-topic');
  if (await vis(topic)) {
    await topic.click();
    await ideas.first().click();
    check((await them.count()) === 5, 'the learner can change the subject');
  }
  await shot('talk-later');

  // Goodbye ends it, whatever is still open: the partner may hold on for one more line first.
  for (let i = 0; i < 4 && !(await vis(page.getByTestId('arena-done'))); i++) {
    const bye = page.getByTestId('arena-tool-bye');
    if ((await bye.getAttribute('aria-pressed')) !== 'true') await bye.click();
    await ideas.first().click();
    await page.waitForTimeout(100);
  }
  check(await vis(page.getByTestId('arena-done')), 'saying goodbye ends the talk');
  await page.getByTestId('next-go').waitFor({ timeout: 5000 }).catch(() => undefined);
  check((await vis(page.getByTestId('next-go'))) && (await vis(page.getByTestId('end-home'))), 'the end leads on to a related exercise, with Home still there');
  check((await page.locator('[data-testid=arena-goals-after] li').count()) >= 1, 'the end shows which things to try were done');
  check((await page.getByTestId('arena-skill').count()) >= 2, 'the end shows what the learner did to keep it going');
  await shot('after');
  await fits('after');

  // The learner starts, with a friend, and no help: only what to say, and the words on a tap.
  await page.goto(`${URL}#/arena/mamak/friend`);
  await page.getByTestId('arena-setup').waitFor();
  await page.getByTestId('arena-starts-you').click();
  await page.getByTestId('aid-none').click();
  await page.getByTestId('arena-start').click();
  await page.getByTestId('arena-talk').waitFor();
  check((await them.count()) === 0, 'the learner can speak first');
  const before = await page.locator('.arena-ideas strong').first().innerText();
  await page.getByTestId('arena-help').click();
  await page.getByTestId('arena-help').click();
  const after = await page.locator('.arena-ideas strong').first().innerText();
  check(before !== after, 'a little more help, twice, turns the idea into a whole line');
  await ideas.first().click();
  check((await page.getByTestId('arena-show-text').count()) >= 1, "with no help the friend's words are heard first and read on a tap");
  await shot('talk-none');

  // The prompt builder.
  await page.goto(`${URL}#/arena/prompt?from=mamak/friend`);
  const box = page.getByTestId('prompt-text');
  await box.waitFor();
  check((await page.getByTestId('prompt-scene').inputValue()) === 'mamak/friend', 'the prompt builder opens on the same scene');
  check((await box.inputValue()).includes('"you" in it means me'), 'the prompt says that "you" in the scene is the learner');
  await page.getByTestId('prompt-more').fill('deposit, tapau');
  const text = await box.inputValue();
  check(text.includes('deposit') && text.includes('tapau'), "the learner's own words are in the prompt");
  await page.getByTestId('prompt-band-3').click();
  check((await box.inputValue()) !== text && (await box.inputValue()).includes('B'), 'the level changes the prompt');
  await box.fill(`${await box.inputValue()} My own last line.`);
  await page.getByTestId('prompt-copy').click();
  await page.waitForFunction(() => document.querySelector('[data-testid=prompt-state]')?.textContent);
  check((await page.evaluate(() => navigator.clipboard.readText())).trim() === (await box.inputValue()).trim(), 'Copy copies exactly the text on screen, with the edit');
  await shot('prompt');
  await fits('prompt builder');

  // Class view on a TV.
  await page.setViewportSize({ width: 1280, height: 720 });
  await page.goto(`${URL}#/arena/condo/neighbour`);
  await page.getByTestId('arena-setup').waitFor();
  await page.getByTestId('arena-start').click();
  await page.getByTestId('arena-talk').waitFor();
  await shot('talk-1280x720', false);

  // Malay and Japanese: the same number of people, lines in the language being learnt, meanings on a tap, and typed lines understood.
  await page.setViewportSize({ width: 390, height: 844 });
  for (const [target, nth, first, typed, wants] of [
    ['ms', 2, 'mamak', 'nak roti canai satu, bang', /^(?!.*[\u3040-\u30ff])/],
    ['ja', 1, 'izakaya', 'とりあえず生ビールをお願いします', /[\u3040-\u30ff]/],
  ]) {
    await page.goto(`${URL}#/settings`);
    await page.locator('[data-option=targetLang] button').nth(nth).click();
    await page.goto(`${URL}#/arena`);
    await page.locator(`[data-testid=arena-place][data-id=${first}]`).waitFor();
    check((await page.getByTestId('arena-place').count()) === places && (await page.getByTestId('arena-partner').count()) === partners, `[${target}] as many places and people as in English`);
    await page.locator(`[data-testid=arena-partner][data-id="${first}/staff"]`).click();
    await page.getByTestId('arena-setup').waitFor();
    await page.locator('[data-testid=arena-sit][data-id=rush]').click();
    await page.getByTestId('arena-starts-them').click();
    await page.getByTestId('aid-full').click();
    await fits(`[${target}] set-up`);
    await page.getByTestId('arena-start').click();
    await page.getByTestId('arena-talk').waitFor();
    check((await page.locator(`.arena-ideas strong[lang=${target}]`).count()) >= 2 && wants.test(await page.locator('.arena-ideas strong').first().innerText()), `[${target}] the lines to say are in the language being learnt`);
    const line = page.locator(`[data-testid=arena-them] .bubble`).first();
    const heard = await line.innerText();
    await page.getByTestId('arena-meaning').first().click();
    check((await line.innerText()).length > heard.length + 5, `[${target}] the meaning is one tap away`);
    if (target === 'ja') check((await page.locator('.arena-ideas ruby').count()) > 0, '[ja] small kana over the kanji');
    const n = await them.count();
    await page.getByTestId('arena-input').fill(typed);
    await page.getByTestId('arena-send').click();
    check((await them.count()) === n + 1 && (await them.last().getAttribute('data-how')) !== 'lost', `[${target}] a typed line is understood`);
    await shot(`talk-${target}`);
    await fits(`[${target}] talk`);
    for (let i = 0; i < 4 && !(await vis(page.getByTestId('arena-done'))); i++) {
      const bye = page.getByTestId('arena-tool-bye');
      if ((await bye.getAttribute('aria-pressed')) !== 'true') await bye.click();
      await ideas.first().click();
      await page.waitForTimeout(100);
    }
    check(await vis(page.getByTestId('arena-done')), `[${target}] saying goodbye ends the talk`);
    await page.goto(`${URL}#/arena/prompt?from=${first}/friend`);
    await box.waitFor();
    check((await page.getByTestId('prompt-scene').inputValue()) === `${first}/friend`, `[${target}] the prompt builder knows the scene`);
  }

  check(outside.length === 0, `nothing is sent to any other site (${outside.join(' ')})`);
  check(errors.length === 0, `no page errors (${errors.join(' | ')})`);
} finally {
  await browser.close();
  server.kill();
}
if (failures.length) {
  console.log(`\n${failures.length} failed`);
  process.exit(1);
}
console.log('\nfree talk: all passed');
