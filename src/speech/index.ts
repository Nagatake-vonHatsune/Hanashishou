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

const LANG_ORDER = ['en-GB', 'en-US', 'en-AU', 'en-IE', 'en-NZ', 'en-CA', 'en-IN', 'en-SG', 'en-ZA'];
const langRank = (lang: string) => {
  const i = LANG_ORDER.indexOf(lang.replace('_', '-'));
  return i === -1 ? LANG_ORDER.length : i;
};

/** English voices, offline ones first. */
export function englishVoices(): SpeechSynthesisVoice[] {
  return voices
    .filter((v) => v.lang.toLowerCase().startsWith('en'))
    .sort((a, b) => Number(b.localService) - Number(a.localService) || langRank(a.lang) - langRank(b.lang) || a.name.localeCompare(b.name));
}

const isOnline = () => (typeof navigator === 'undefined' ? true : navigator.onLine);

export function chooseVoice(savedURI?: string, online = isOnline()): SpeechSynthesisVoice | null {
  const en = englishVoices();
  const saved = en.find((v) => v.voiceURI === savedURI);
  if (saved && (saved.localService || online)) return saved;
  const local = en.find((v) => v.localService);
  if (local) return local;
  if (online && en.length) return en[0];
  return null;
}

export type VoiceStatus = 'offline-ready' | 'online-only' | 'none' | 'unsupported';

export function voiceStatus(): VoiceStatus {
  if (!supported) return 'unsupported';
  const en = englishVoices();
  if (en.some((v) => v.localService)) return 'offline-ready';
  if (en.length) return 'online-only';
  return 'none';
}

export interface SpeakOptions {
  slow?: boolean;
  voiceURI?: string;
  rate?: number;
  onEnd?: () => void;
}

export const SLOW_FACTOR = 0.65;

/** Spoken by "Test voice". Always English: the voices are English whatever the interface language. */
export const SAMPLE_TEXT = "Hello! I'm ready to practise with you.";

/** Must be called directly from a tap/click handler (iOS). Returns false when speech is unavailable. */
export function speak(text: string, opts: SpeakOptions = {}): boolean {
  if (!supported || !text.trim()) return false;
  const voice = chooseVoice(opts.voiceURI);
  if (!voice) return false;
  const synth = window.speechSynthesis;
  if (synth.speaking || synth.pending) synth.cancel();
  const u = new SpeechSynthesisUtterance(text);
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
