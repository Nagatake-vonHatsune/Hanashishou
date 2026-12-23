// Text-to-speech (SPEC 11), using the browser's built-in Web Speech API.
// - Prefer local (offline) English voices: SpeechSynthesisVoice.localService.
// - Chrome desktop's Google voices are online-only: used only when online and no local voice exists.
// - iPhone/iPad: speech must start from a tap. Call speak() synchronously inside a click handler, never on a timer.
// - Voices load asynchronously in some browsers: wait for `voiceschanged`.
// - No usable voice: speak() returns false and the game carries on as text only.

export const supported =
  typeof window !== 'undefined' && 'speechSynthesis' in window && typeof SpeechSynthesisUtterance !== 'undefined';

let voices: SpeechSynthesisVoice[] = [];
const listeners = new Set<() => void>();

function refresh() {
  if (!supported) return;
  voices = window.speechSynthesis.getVoices();
  for (const fn of listeners) fn();
}

/** Resolves once voices are available, or after a timeout (some devices never fire voiceschanged). */
export function loadVoices(timeoutMs = 2500): Promise<SpeechSynthesisVoice[]> {
  if (!supported) return Promise.resolve([]);
  refresh();
  window.speechSynthesis.addEventListener?.('voiceschanged', refresh);
  if (voices.length) return Promise.resolve(voices);
  return new Promise((resolve) => {
    const done = () => {
      window.speechSynthesis.removeEventListener?.('voiceschanged', done);
      refresh();
      resolve(voices);
    };
    window.speechSynthesis.addEventListener?.('voiceschanged', done);
    setTimeout(done, timeoutMs);
  });
}

export function onVoicesChanged(fn: () => void): () => void {
  listeners.add(fn);
  return () => listeners.delete(fn);
}

const LANG_ORDER = ['en-GB', 'en-US', 'en-AU', 'en-IE', 'en-NZ', 'en-CA', 'en-IN', 'en-SG', 'en-ZA', 'ja-JP', 'ms-MY', 'ms', 'id-ID'];
const langRank = (lang: string) => {
  const i = LANG_ORDER.indexOf(lang.replace('_', '-'));
  return i === -1 ? LANG_ORDER.length : i;
};

/**
 * Voices for a learnt language, offline ones first. Malay voices are rare on phones, so Indonesian voices
 * (close, but not the same) are listed after any Malay ones as a fallback.
 */
export function voicesFor(lang = 'en'): SpeechSynthesisVoice[] {
  const prefixes = lang === 'ms' ? ['ms', 'id'] : [lang];
  const rank = (v: SpeechSynthesisVoice) => prefixes.findIndex((p) => v.lang.toLowerCase().startsWith(p));
  return voices
    .filter((v) => rank(v) !== -1)
    .sort((a, b) => rank(a) - rank(b) || Number(b.localService) - Number(a.localService) || langRank(a.lang) - langRank(b.lang) || a.name.localeCompare(b.name));
}

export const englishVoices = () => voicesFor('en');

/** True when the voice is an Indonesian stand-in for Malay. */
export const isFallbackVoice = (v: SpeechSynthesisVoice | null | undefined, lang: string) =>
  !!v && lang === 'ms' && v.lang.toLowerCase().startsWith('id');

const isOnline = () => (typeof navigator === 'undefined' ? true : navigator.onLine);

export function chooseVoice(savedURI?: string, online = isOnline(), lang = 'en'): SpeechSynthesisVoice | null {
  const en = voicesFor(lang);
  const saved = en.find((v) => v.voiceURI === savedURI);
  if (saved && (saved.localService || online)) return saved;
  const local = en.find((v) => v.localService);
  if (local) return local;
  if (online && en.length) return en[0];
  return null;
}

export type VoiceStatus = 'offline-ready' | 'online-only' | 'none' | 'unsupported';

export function voiceStatus(lang = 'en'): VoiceStatus {
  if (!supported) return 'unsupported';
  const en = voicesFor(lang);
  if (en.some((v) => v.localService)) return 'offline-ready';
  if (en.length) return 'online-only';
  return 'none';
}

export interface SpeakOptions {
  lang?: string; // learnt language: 'en' | 'ja' | 'ms'
  slow?: boolean;
  voiceURI?: string;
  rate?: number;
  onEnd?: () => void;
}

export const SLOW_FACTOR = 0.65;

/** Spoken by "Test voice", in the language being learnt (not the interface language). */
export const SAMPLE_TEXTS: Record<string, string> = {
  en: "Hello! I'm ready to practise with you.",
  ja: 'こんにちは。一緒に練習しましょう。',
  ms: 'Helo! Saya sedia untuk berlatih bersama anda.',
};
export const SAMPLE_TEXT = SAMPLE_TEXTS.en;

/**
 * Respellings for the device voice only; the screen keeps the real spelling. Malay and Indonesian voices
 * read "khabar" with a harsh kh, but Malaysians say "kabar" (Sam, 7 Nov 2026).
 */
const SAY_AS: Record<string, Array<[RegExp, string]>> = {
  ms: [[/\b([Kk])habar/g, '$1abar']],
};

/** The text handed to the voice for a learnt language (lang 'ms', 'ms-MY', ...). */
export function spokenText(text: string, lang = 'en'): string {
  return (SAY_AS[lang.slice(0, 2)] ?? []).reduce((t, [re, to]) => t.replace(re, to), text);
}

/** Must be called directly from a tap/click handler (iOS). Returns false when speech is unavailable. */
export function speak(text: string, opts: SpeakOptions = {}): boolean {
  if (!supported || !text.trim()) return false;
  const voice = chooseVoice(opts.voiceURI, isOnline(), opts.lang ?? 'en');
  if (!voice) return false;
  const synth = window.speechSynthesis;
  if (synth.speaking || synth.pending) synth.cancel();
  const u = new SpeechSynthesisUtterance(spokenText(text, opts.lang));
  u.voice = voice;
  u.lang = voice.lang;
  u.rate = (opts.rate ?? 1) * (opts.slow ? SLOW_FACTOR : 1);
  if (opts.onEnd) {
    u.onend = opts.onEnd;
    u.onerror = opts.onEnd;
  }
  synth.speak(u);
  return true;
}

/**
 * Listen mode: queue several lines in one go. All utterances are queued inside the same tap, which iOS allows.
 * onLine(i) fires as each line starts; onDone when the last ends or speech stops. Returns false when unavailable.
 */
export function speakAll(texts: string[], opts: SpeakOptions & { onLine?: (i: number) => void } = {}): boolean {
  const lines = texts.filter((t) => t.trim());
  if (!supported || !lines.length) return false;
  const voice = chooseVoice(opts.voiceURI, isOnline(), opts.lang ?? 'en');
  if (!voice) return false;
  const synth = window.speechSynthesis;
  synth.cancel();
  lines.forEach((text, i) => {
    const u = new SpeechSynthesisUtterance(spokenText(text, opts.lang));
    u.voice = voice;
    u.lang = voice.lang;
    u.rate = (opts.rate ?? 1) * (opts.slow ? SLOW_FACTOR : 1);
    u.onstart = () => opts.onLine?.(i);
    if (i === lines.length - 1) {
      u.onend = () => opts.onEnd?.();
      u.onerror = () => opts.onEnd?.();
    }
    synth.speak(u);
  });
  return true;
}

/** The voice and pitch for each speaker of a conversation: a second offline voice where the device has one, otherwise the same
 *  voice pitched lower or higher, so two people never sound alike. The first speaker keeps the learner's own voice. */
export function castVoices(speakers: number, first: SpeechSynthesisVoice, lang: string): { voice: SpeechSynthesisVoice; pitch: number }[] {
  const others = voicesFor(lang).filter((v) => v.voiceURI !== first.voiceURI && v.localService && isFallbackVoice(v, lang) === isFallbackVoice(first, lang));
  const pitches = [1, 0.75, 1.3];
  return Array.from({ length: speakers }, (_, i) => (i > 0 && others[i - 1] ? { voice: others[i - 1], pitch: 1 } : { voice: first, pitch: pitches[i % pitches.length] }));
}

/** Read a conversation aloud from one tap, each speaker (`who`, 0 for the first) in their own voice. False when unavailable. */
export function speakTurns(lines: { text: string; who?: number }[], opts: SpeakOptions = {}): boolean {
  if (!supported || !lines.length) return false;
  const lang = opts.lang ?? 'en';
  const first = chooseVoice(opts.voiceURI, isOnline(), lang);
  if (!first) return false;
  const cast = castVoices(1 + Math.max(...lines.map((l) => l.who ?? 0)), first, lang);
  const synth = window.speechSynthesis;
  synth.cancel();
  lines.forEach((l, i) => {
    const { voice, pitch } = cast[l.who ?? 0];
    const u = new SpeechSynthesisUtterance(spokenText(l.text, lang));
    u.voice = voice;
    u.lang = voice.lang;
    u.pitch = pitch;
    u.rate = (opts.rate ?? 1) * (opts.slow ? SLOW_FACTOR : 1);
    if (i === lines.length - 1 && opts.onEnd) {
      u.onend = opts.onEnd;
      u.onerror = opts.onEnd;
    }
    synth.speak(u);
  });
  return true;
}

export function stopSpeaking() {
  if (supported) window.speechSynthesis.cancel();
}

export type Platform = 'ios' | 'android' | 'windows' | 'mac' | 'other';

export function detectPlatform(): Platform {
  if (typeof navigator === 'undefined') return 'other';
  const ua = navigator.userAgent;
  if (/iPhone|iPad|iPod/.test(ua) || (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1)) return 'ios';
  if (/Android/.test(ua)) return 'android';
  if (/Windows/.test(ua)) return 'windows';
  if (/Macintosh/.test(ua)) return 'mac';
  return 'other';
}
