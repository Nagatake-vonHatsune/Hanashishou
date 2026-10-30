// Support-language strings that still need a translation (and native review) start with this marker,
// e.g. "【JA placeholder】". The UI shows them muted so nobody mistakes them for real Japanese.
export const placeholderFor = (lang: string) => `【${lang.toUpperCase()} placeholder】`;

export const isPlaceholder = (s: string | undefined): boolean => !!s && /^【[A-Z]{2,3} placeholder】/.test(s);
