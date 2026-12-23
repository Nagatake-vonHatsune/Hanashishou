// npm run flag:form <form link> [--html saved-page.html]
// Writes content/feedback-form.json from the teacher's Google Form, so the ⚑ button can send reports.
import { readFileSync, writeFileSync } from 'node:fs';
import { parseFormPage } from '../src/feedback/formpage';
import { validForm } from '../src/feedback/sheet';

const args = process.argv.slice(2);
const url = args.find((a) => /^https:\/\//.test(a));
const htmlAt = args.indexOf('--html');
if (!url) {
  console.error('Usage: npm run flag:form <https://docs.google.com/forms/d/e/…/viewform> [--html page.html]');
  process.exit(1);
}
const res = htmlAt >= 0 ? null : await fetch(url, { redirect: 'follow' });
const html = htmlAt >= 0 ? readFileSync(args[htmlAt + 1], 'utf8') : await res!.text();
const form = parseFormPage(html, res?.url ?? url);
if (!validForm(form)) throw new Error('The form data did not check out.');
writeFileSync(new URL('../content/feedback-form.json', import.meta.url), JSON.stringify(form, null, 2) + '\n');
console.log(`content/feedback-form.json written: ${form.action}`);
