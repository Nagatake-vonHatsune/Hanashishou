// Accessibility audit (RELEASE-1.0 item 12): axe-core's WCAG 2.1 A/AA rules, plus its best-practice rules, on every
// main screen, in all four themes (light and dark), in high contrast, and in the three interface languages.
// Prints one line per rule broken, with where it happened, and writes test-results/a11y.json.
// A11Y_STRICT=1 makes serious or critical WCAG findings fail the run (CI sets it); best-practice findings only report.
// Usage: npm run build && npm install --no-save playwright axe-core && node tests/e2e/a11y.mjs

import { createRequire } from 'node:module';
import { spawn } from 'node:child_process';
import fs from 'node:fs';

const require = createRequire(import.meta.url);
const { chromium, devices } = require('playwright');
const AXE = fs.readFileSync(require.resolve('axe-core/axe.min.js'), 'utf8');
const PORT = 4181;
const URL = `http://localhost:${PORT}/`;
const OUT = 'test-results';
fs.mkdirSync(OUT, { recursive: true });

const server = spawn(process.execPath, ['node_modules/vite/bin/vite.js', 'preview', '--port', String(PORT), '--strictPort'], { stdio: 'pipe' });
await new Promise((resolve, reject) => {
  server.stdout.on('data', (d) => String(d).includes(String(PORT)) && resolve());
  server.on('exit', (code) => reject(new Error(`preview exited ${code}`)));
  setTimeout(() => reject(new Error('preview did not start')), 20000);
});

/** A homework set of one question, packed as src/classrecord/link.ts does without compression. */
const QS = [
  { k: 'choose', ask: 'I ____ home.', options: ['goed', 'went'], right: 1, whole: 'I went home.' },
  { k: 'order', ask: 'A plan', tiles: ['go', 'Let’s', 'now.'], right: 'Let’s go now.' },
  { k: 'recall', how: 'fix', ask: 'I goed home.', right: 'I went home.', hint: 'go, went' },
];
const HOMEWORK = (i) => 'j' + Buffer.from(JSON.stringify({ kind: 'homework', v: 1, lang: 'en', ui: 'en', made: '2026-12-26T02:00:00.000Z', qs: [QS[i]] })).toString('base64url');

/** [name, hash, how to reach the state]. 'choice' plays on until the first choice point. */
const SCREENS = [
  ['home', '#/'],
  ['browse', '#/browse'],
  ['play', '#/play/health/gym_membership'],
  ['play-choice', '#/play/health/gym_membership', 'choice'],
  ['tutorial', '#/tutorial'],
  ['level', '#/level'],
  ['random', '#/random'],
  ['vocab', '#/vocab'],
  ['frameworks', '#/frameworks'],
  ['phrases', '#/phrases'],
  ['games', '#/games'],
  ['warmup', '#/warmup'],
  ['level-check', '#/check'],
  ['level-check-result', '#/check', 'check-result'],
  ['level-check-question', '#/check', 'check'],
  ['progress', '#/progress'],
  ['report', '#/progress/report'],
  ['focus', '#/focus'],
  ['focus-tenses', '#/focus/tenses'],
  ['topic-home', '#/focus/topic/tenses'],
  ['topic-section', '#/focus/topic/tenses/past-perfect'],
  ['focus-sounds', '#/focus/sounds?mode=2'],
  ['focus-lesson', '#/focus/lesson/tenses-lesson'],
  ['exam', '#/exam'],
  ['exam-reading', '#/exam/7?mode=practice'],
  ['exam-listening', '#/exam/3?mode=practice'],
  ['exam-photo', '#/exam/1?mode=practice'],
  ['exam-timed', '#/exam/6?mode=timed'],
  ['exam-mixed', '#/exam/mixed-20'],
  ['exam-mock', '#/exam/mock'],
  ['exam-mock-run', '#/exam/mock', 'mock'],
  ['primer', '#/primer'],
  ['primer-chapter', '#/primer/hello'],
  ['roleplay', '#/roleplay'],
  ['roleplay-setup', '#/roleplay/daily-life/mamak_order'],
  ['roleplay-turn', '#/roleplay/daily-life/mamak_order', 'roleplay'],
  ['arena', '#/arena'],
  ['arena-setup', '#/arena/mamak/staff'],
  ['arena-talk', '#/arena/mamak/staff', 'arena'],
  ['arena-prompt', '#/arena/prompt'],
  ['results', '#/results/a11y'], // an episode's results, with «What's next»
  ['settings', '#/settings'],
  ['voice', '#/voice'],
  ['home-switch', '#/', 'switch'],
  ['students', '#/students'],
  ['student', '#/students/me'],
  ['class-report', '#/students/me/a11y-1'],
  ['homework-choose', `#/homework?d=${HOMEWORK(0)}`],
  ['homework-order', `#/homework?d=${HOMEWORK(1)}`],
  ['homework-recall', `#/homework?d=${HOMEWORK(2)}`],
  ['quick', '#/quick'],
  ['quick-plan', '#/quick', 'quick-plan'],
  ['quick-run', '#/quick/plan', 'quick-run'],
  ['quick-card', '#/quick/now', 'quick-card'],
];

// Screens only learners of Japanese or Malay see.
const JA_SCREENS = [['arena-talk', '#/arena/izakaya/staff', 'arena'], ['primer', '#/primer'], ['primer-chapter', '#/primer/ja-food'], ['kana-set', '#/kana/h1'], ['kanji-set', '#/kana/j2'], ['class', '#/class'], ['exam', '#/exam'], ['exam-listening', '#/exam/2?mode=practice'], ['exam-reading', '#/exam/7?mode=practice'], ['focus', '#/focus'], ['sounds', '#/focus/ja-sounds?mode=2'], ['class-print', '#/class/daily-life/eating-out/1/print/teacher', 'print'], ['quick-plan', '#/quick', 'quick-plan'], ['quick-run', '#/quick/plan', 'quick-run'], ['quick-card', '#/quick/now', 'quick-card']];
const MS_SCREENS = [['arena-talk', '#/arena/mamak/staff', 'arena'], ['primer', '#/primer'], ['class', '#/class'], ['exam', '#/exam'], ['exam-listening', '#/exam/4?mode=practice'], ['focus', '#/focus'], ['class-print', '#/class/daily-life/eating-out/1/print/teacher', 'print'], ['quick-plan', '#/quick', 'quick-plan']];

const CONFIGS = [];
for (const scheme of ['light', 'dark']) for (const theme of ['lion', 'teal', 'neon', 'flame']) CONFIGS.push({ scheme, theme, uiLang: 'en', contrast: 'normal' });
for (const scheme of ['light', 'dark']) CONFIGS.push({ scheme, theme: 'lion', uiLang: 'en', contrast: 'high' });
for (const uiLang of ['ja', 'ms']) CONFIGS.push({ scheme: 'light', theme: 'lion', uiLang, contrast: 'normal' });
for (const scheme of ['light', 'dark']) {
  CONFIGS.push({ scheme, theme: 'lion', uiLang: 'en', contrast: 'normal', targetLang: 'ja', screens: JA_SCREENS });
  CONFIGS.push({ scheme, theme: 'lion', uiLang: 'en', contrast: 'normal', targetLang: 'ms', screens: MS_SCREENS });
}
const label = (c) => `${c.targetLang ? `learning-${c.targetLang}-` : ''}${c.theme}-${c.scheme}${c.contrast === 'high' ? '-high' : ''}${c.uiLang !== 'en' ? `-${c.uiLang}` : ''}`;

const TAGS = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa', 'best-practice'];
const rules = new Map(); // rule id -> { impact, help, wcag, nodes, where:Set, samples:[] }
const contrast = new Map(); // 'fg on bg' -> { ratio, need, where:Set, targets:Set } (every colour pair axe found too faint)
const errors = []; // screens that could not be audited (fail the run in strict mode)
const pageErrors = []; // script errors on the page while auditing (reported only)

async function audit(page, where) {
  if (!(await page.evaluate(() => typeof window.axe !== 'undefined'))) await page.addScriptTag({ content: AXE });
  const res = await page.evaluate((tags) => window.axe.run(document, { runOnly: { type: 'tag', values: tags }, resultTypes: ['violations'] }), TAGS);
  for (const v of res.violations) {
    const wcag = v.tags.some((t) => /^wcag2\d*a+$/.test(t));
    const r = rules.get(v.id) ?? { impact: v.impact, help: v.help, wcag, nodes: 0, where: new Set(), samples: [] };
    r.nodes += v.nodes.length;
    r.where.add(where);
    for (const n of v.nodes) {
      const d = v.id === 'color-contrast' ? n.any?.[0]?.data : null;
      if (d?.fgColor) {
        const key = `${d.fgColor} on ${d.bgColor}`;
        const c = contrast.get(key) ?? { ratio: d.contrastRatio, need: d.expectedContrastRatio, where: new Set(), targets: new Set() };
        c.where.add(where);
        if (c.targets.size < 4) c.targets.add(n.target.join(' '));
        contrast.set(key, c);
      }
      if (r.samples.length >= 6 || r.samples.some((s) => s.target === n.target.join(' '))) continue;
      r.samples.push({ where, target: n.target.join(' '), html: n.html.slice(0, 160), why: (n.failureSummary ?? '').split('\n').slice(1, 3).join(' ').trim().slice(0, 200) });
    }
    rules.set(v.id, r);
  }
}

/** Writes settings straight into the app's IndexedDB (the app merges them over its defaults on load). */
const putSettings = (page, patch) =>
  page.evaluate(
    (patch) =>
      new Promise((resolve, reject) => {
        const open = indexedDB.open('hanashishou');
        open.onerror = () => reject(open.error);
        open.onsuccess = () => {
          const store = open.result.transaction('profile', 'readwrite').objectStore('profile');
          store.put([{ id: 'a11y', target: 'en', packId: 'daily-life', episodeId: 'mamak_order', at: Date.now(), sessionBand: 2, overallBand: 2, provisional: false, signalCount: 9, stretched: false, endedEarly: false, samples: [], nextStep: { features: [] } }], 'history');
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

/** A class kept for the device's learner, so the students screens have something to show. */
const CLASSES = [{
  id: 'a11y-1', v: 1, app: 'hanashishou', lang: 'en', sid: 'p-a11y', startedAt: '2026-12-26T02:00:00.000Z', endedAt: '2026-12-26T02:45:00.000Z', minutes: 45, note: 'A note.', next: 'The next scene.',
  activities: [{
    kind: 'grammar', ref: 'focus:tenses', title: { en: 'Tenses', ja: '時制', ms: 'Kala' }, at: '2026-12-26T02:00:00.000Z', seconds: 600, asked: 4, right: 3,
    covered: [{ id: 'w', type: 'word', text: 'keen', meaning: { en: 'eager', ja: '熱心な', ms: 'berminat' } }, { id: 'p', type: 'pattern', text: 'I went home.' }],
    mistakes: [{ id: 'p', text: 'I went home.', answers: ['goed', null], right: 'went', times: 2 }],
  }],
}];
const putClasses = (page) =>
  page.evaluate(
    (cs) =>
      new Promise((resolve, reject) => {
        const open = indexedDB.open('hanashishou-students');
        open.onupgradeneeded = () => open.result.createObjectStore('kv');
        open.onerror = () => reject(open.error);
        open.onsuccess = () => {
          const kv = open.result.transaction('kv', 'readwrite').objectStore('kv');
          // A second student, so the class brings the reminder to save a copy.
          kv.put({ active: 'me', list: ['me', 'a11y-2'].map((id) => ({ id, name: id === 'me' ? '' : 'Student A', createdAt: '2026-12-01T00:00:00.000Z', target: 'en', band: 2 })) }, 'students');
          const put = kv.put(cs, 'classes:me');
          put.onsuccess = () => (open.result.close(), resolve());
          put.onerror = () => reject(put.error);
        };
      }),
    CLASSES,
  );

async function reach(page, hash, how) {
  await page.evaluate((h) => (location.hash = h), hash);
  await page.waitForTimeout(600);
  if (how === 'print') {
    // The booklet as the printer gets it goes with the report, to look over by eye.
    await page.locator('.cp-section').first().waitFor({ timeout: 10000 });
    const lang = await page.locator('.cp-paper').getAttribute('lang');
    fs.mkdirSync('test-results', { recursive: true });
    await page.pdf({ path: `test-results/booklet-${lang}.pdf`, format: 'A4', printBackground: true, margin: { top: '12mm', bottom: '12mm', left: '12mm', right: '12mm' } });
    return;
  }
  if (how === 'switch') {
    await page.getByTestId('home-who').click();
    await page.getByTestId('home-switch').waitFor();
    return;
  }
  if (how === 'quick-plan') {
    await page.getByTestId('quick-make').click();
    await page.getByTestId('quick-plan').waitFor();
    return;
  }
  if (how === 'quick-run') {
    await page.getByTestId('quick-start').click();
    await page.getByTestId('quick-run').waitFor();
    return;
  }
  if (how === 'quick-card') {
    // The check at the end always has word cards; open the first one's answer.
    await page.locator('[data-testid=quick-timeline] button').last().click();
    await page.locator('[data-testid=quick-step][data-task=today]').click();
    await page.getByTestId('quick-show').click();
    await page.getByTestId('quick-answer').first().waitFor();
    return;
  }
  if (how === 'roleplay') {
    await page.getByTestId('rp-start').click();
    await page.getByTestId('rp-turn').waitFor();
    return;
  }
  if (how === 'check' || how === 'check-result') {
    if (how === 'check') await page.getByTestId('lc-purpose-checkpoint').click();
    await page.getByTestId('lc-length-quick').click();
    await page.getByTestId(how === 'check' ? 'lc-start' : 'lc-skip-warmup').click();
    await page.getByTestId('lc-question').waitFor();
    if (how === 'check') return;
    for (let i = 0; i < 3; i++) await page.getByTestId('lc-unsure').click();
    for (let i = 0; i < 3; i++) await page.getByTestId('lc-too-hard').click();
    await page.getByTestId('lc-task-open').click();
    await page.getByTestId('lc-task-writing').click();
    // One picture per interface language goes with the report, to look over by eye.
    const ui = await page.evaluate(() => document.documentElement.lang);
    const file = `test-results/level-check-${ui}.png`;
    fs.mkdirSync('test-results', { recursive: true });
    if (!fs.existsSync(file)) await page.screenshot({ path: file, fullPage: true });
    return;
  }
  if (how === 'mock') {
    await page.locator('[data-testid=mock-start], [data-testid=mock-resume]').first().click();
    await page.getByTestId('mock-run').waitFor();
    await page.getByTestId('mock-map').locator('summary').click();
    return;
  }
  if (how === 'arena') {
    await page.getByTestId('arena-start').click();
    await page.getByTestId('arena-idea').first().click();
    await page.waitForTimeout(400);
    return;
  }
  if (how !== 'choice') return;
  for (let i = 0; i < 60; i++) {
    if (await page.locator('.choice').first().isVisible().catch(() => false)) return;
    let moved = false;
    for (const sel of ['[data-testid=continue]', '[data-testid=next-scene]']) {
      const el = page.locator(sel).first();
      if (await el.isVisible().catch(() => false)) {
        await el.click();
        moved = true;
        break;
      }
    }
    if (!moved) await page.waitForTimeout(150);
  }
}

const browser = await chromium.launch();
try {
  // First run, before any setting: both welcome pages, their options and the short Home, in light and dark.
  for (const scheme of ['light', 'dark']) {
    const context = await browser.newContext({ ...devices['iPhone 13'], colorScheme: scheme, serviceWorkers: 'block' });
    const page = await context.newPage();
    await page.goto(URL);
    await page.getByTestId('comfort').waitFor({ timeout: 10000 });
    await audit(page, `onboarding@lion-${scheme}`);
    await page.getByTestId('comfort-next').click();
    await page.getByTestId('welcome-fun').waitFor();
    await audit(page, `onboarding-start@lion-${scheme}`);
    await page.getByTestId('welcome-options').click();
    await page.getByTestId('welcome-more').waitFor();
    await audit(page, `onboarding-options@lion-${scheme}`);
    await page.getByTestId('welcome-more-done').click();
    await page.getByTestId('onboarding-done').click();
    await page.getByTestId('home-all').waitFor();
    await audit(page, `first-home@lion-${scheme}`);
    await context.close();
  }

  for (const cfg of CONFIGS) {
    const context = await browser.newContext({ ...devices['iPhone 13'], colorScheme: cfg.scheme, serviceWorkers: 'block' });
    const page = await context.newPage();
    page.on('pageerror', (e) => pageErrors.push(`${label(cfg)}: ${e.message}`));
    await page.goto(URL);
    await page.getByTestId('comfort').waitFor({ timeout: 10000 });
    await putSettings(page, { firstRunDone: true, theme: cfg.theme, uiLang: cfg.uiLang, contrast: cfg.contrast, ...(cfg.targetLang ? { targetLang: cfg.targetLang } : {}) });
    await putClasses(page);
    await page.reload();
    await page.waitForTimeout(800);
    const screens = cfg.screens ?? SCREENS;
    for (const [name, hash, how] of screens) {
      try {
        await reach(page, hash, how);
        await audit(page, `${name}@${label(cfg)}`);
      } catch (e) {
        errors.push(`${name}@${label(cfg)}: ${e.message.split('\n')[0]}`);
      }
    }
    console.log(`audited ${screens.length} screens: ${label(cfg)}`);
    await context.close();
  }
} finally {
  await browser.close();
  server.kill();
}

// Report: worst first. "where" is condensed to screens and configs so a theme-only problem is easy to spot.
const ORDER = { critical: 0, serious: 1, moderate: 2, minor: 3 };
const list = [...rules.entries()].sort((a, b) => (ORDER[a[1].impact] ?? 9) - (ORDER[b[1].impact] ?? 9) || b[1].nodes - a[1].nodes);
const summary = [];
for (const [id, r] of list) {
  const screens = [...new Set([...r.where].map((w) => w.split('@')[0]))];
  const configs = [...new Set([...r.where].map((w) => w.split('@')[1]))];
  summary.push({ id, impact: r.impact, wcag: r.wcag, help: r.help, nodes: r.nodes, screens, configs, samples: r.samples });
  console.log(`\n[${r.impact}${r.wcag ? '' : ', best practice'}] ${id}: ${r.help} (${r.nodes} elements)`);
  console.log(`  screens: ${screens.join(', ')}`);
  console.log(`  configs: ${configs.length === CONFIGS.length ? 'all' : configs.join(', ')}`);
  for (const s of r.samples) console.log(`  - ${s.where}: ${s.target}\n      ${s.html}\n      ${s.why}`);
}
if (contrast.size) {
  console.log(`\nColour pairs below the contrast minimum (${contrast.size}):`);
  for (const [key, c] of [...contrast.entries()].sort((a, b) => a[1].ratio - b[1].ratio)) {
    const configs = [...new Set([...c.where].map((w) => w.split('@')[1]))];
    console.log(`  ${key}: ${c.ratio} (needs ${c.need}) in ${configs.join(', ')}; e.g. ${[...c.targets].join(' | ')}`);
  }
}
fs.writeFileSync(`${OUT}/a11y.json`, JSON.stringify({ rules: summary, errors, pageErrors }, null, 2));
if (errors.length) console.log(`\nScreens that could not be audited:\n  ${errors.join('\n  ')}`);
if (pageErrors.length) console.log(`\nPage script errors (${pageErrors.length}):\n  ${[...new Set(pageErrors)].slice(0, 10).join('\n  ')}`);

const blocking = summary.filter((r) => r.wcag && (r.impact === 'serious' || r.impact === 'critical'));
console.log(`\n${summary.length} rules broken; ${blocking.length} serious or critical WCAG rules.`);
if (process.env.A11Y_STRICT === '1' && (blocking.length || errors.length)) process.exit(1);
process.exit(0);
