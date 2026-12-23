// Reads a Google Form's public page and finds the entry number of each ⚑ report question (Who, App, Where,
// On screen, Typed, Note). Used by `npm run flag:form`; never at run time. Same file in Kata-Kata (tools/flag-formpage.ts).

import { REPORT_FIELDS, type FormConfig, type ReportField } from './sheet';

const TITLES: Record<string, ReportField> = { who: 'who', app: 'app', where: 'where', 'on screen': 'screen', typed: 'typed', note: 'note' };

/** The form's id from its link (…/forms/d/e/<id>/viewform or …/formResponse). */
export function formId(url: string): string | null {
  return /\/forms\/d\/e\/([A-Za-z0-9_-]+)\//.exec(url + '/')?.[1] ?? null;
}

/** Parse FB_PUBLIC_LOAD_DATA_ from the page. Throws with a plain reason when a question is missing. */
export function parseFormPage(html: string, url: string): FormConfig {
  const id = formId(url);
  if (!id) throw new Error(`Not a Google Form link: ${url}`);
  const m = /FB_PUBLIC_LOAD_DATA_\s*=\s*(\[[\s\S]*?\]);\s*<\/script>/.exec(html);
  if (!m) throw new Error('The page has no form data (is the form published and open to anyone?)');
  const data = JSON.parse(m[1]) as unknown[];
  const items = ((data[1] as unknown[] | undefined)?.[1] ?? []) as unknown[][];
  const entries: Partial<Record<ReportField, string>> = {};
  for (const item of items) {
    const title = String(item?.[1] ?? '').trim().toLowerCase();
    const field = TITLES[title];
    const entry = (item?.[4] as unknown[][] | undefined)?.[0]?.[0];
    if (field && typeof entry === 'number') entries[field] = `entry.${entry}`;
  }
  const missing = REPORT_FIELDS.filter((k) => !entries[k]);
  if (missing.length) throw new Error(`Questions not found: ${missing.join(', ')} (titles must be Who, App, Where, On screen, Typed, Note)`);
  return { action: `https://docs.google.com/forms/d/e/${id}/formResponse`, entries: entries as Record<ReportField, string> };
}
