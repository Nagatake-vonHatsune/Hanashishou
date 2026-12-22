// Feedback sheet (⚑): the screen is captured when it opens; pick who you are, a type, optionally a line, add a note, Send.
// Send goes to the teacher's sheet (sheet.ts); copy or share the same text is still there under «Or copy the text».

import { useMemo, useRef, useState } from 'preact/hooks';
import { t } from '../i18n';
import { currentTarget, getProfile } from '../store';
import { buildFeedback, buildReport, FEEDBACK_TYPES, type FeedbackContext, type FeedbackLine, type FeedbackType } from '.';
import { lastWho, rememberWho, screenText, sendReport, typedText, type Who } from './sheet';

export function feedbackContext(extra: Partial<FeedbackContext> & { screen: string }): FeedbackContext {
  const p = getProfile();
  return {
    target: currentTarget(),
    uiLang: p.settings.uiLang,
    supportLang: p.settings.supportLang,
    band: p.level.band,
    version: __APP_VERSION__,
    ...extra,
  };
}

export interface Snapshot {
  screen: string;
  typed: string;
}

/** What is on screen right now (call before the sheet opens, so the sheet itself is not in it). */
export function takeSnapshot(): Snapshot {
  return { screen: screenText(), typed: typedText() };
}

export function FeedbackSheet({ context, lines = [], snapshot, onClose }: { context: FeedbackContext; lines?: FeedbackLine[]; snapshot?: Snapshot; onClose: () => void }) {
  const [snap] = useState<Snapshot>(() => snapshot ?? takeSnapshot());
  const [who, setWho] = useState<Who>(() => lastWho() ?? 'Student');
  const [sent, setSent] = useState<'sending' | 'sent' | 'queued' | 'saved' | null>(null);
  const [type, setType] = useState<FeedbackType>(lines.length ? 'wording' : 'idea');
  const [lineIdx, setLineIdx] = useState(lines.length ? lines.length - 1 : -1);
  const [message, setMessage] = useState('');
  const [status, setStatus] = useState<'copied' | 'failed' | null>(null);
  const area = useRef<HTMLTextAreaElement>(null);
  const text = useMemo(() => buildFeedback(context, type, message, lines[lineIdx]), [context, type, message, lineIdx]);
  const canShare = typeof navigator !== 'undefined' && !!navigator.share;

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(text);
      setStatus('copied');
    } catch {
      area.current?.select();
      setStatus(document.execCommand?.('copy') ? 'copied' : 'failed');
    }
  };
  const send = async () => {
    setSent('sending');
    rememberWho(who);
    setSent(await sendReport(buildReport(context, type, message, lines[lineIdx], who, snap)));
  };
  const share = async () => {
    try {
      await navigator.share({ title: 'Hanashishou feedback', text });
    } catch {
      /* cancelled */
    }
  };

  return (
    <div class="sheet-backdrop" onClick={onClose}>
      <div class="sheet feedback-sheet" onClick={(e) => e.stopPropagation()} role="dialog" aria-modal="true" aria-label={t('fb.title')} data-testid="feedback-sheet">
        <div class="row sheet-head">
          <strong>💬 {t('fb.title')}</strong>
          <button type="button" class="icon-btn" aria-label={t('common.close')} onClick={onClose}>✕</button>
        </div>
        <p class="muted small">{t('fb.intro')}</p>
        <div class="chips" role="radiogroup" aria-label={t('fb.who')}>
          {(['Student', 'Teacher'] as const).map((w) => (
            <button key={w} type="button" role="radio" class={`chip${who === w ? ' on' : ''}`} aria-checked={who === w} onClick={() => setWho(w)} data-testid={`feedback-who-${w.toLowerCase()}`}>
              {t(`fb.who.${w.toLowerCase()}`)}
            </button>
          ))}
        </div>
        <div class="chips" role="group" aria-label={t('fb.type')}>
          {FEEDBACK_TYPES.map((k) => (
            <button key={k} type="button" class={`chip${type === k ? ' on' : ''}`} aria-pressed={type === k} onClick={() => setType(k)}>
              {t(`fb.type.${k}`)}
            </button>
          ))}
        </div>
        {lines.length > 0 && (
          <label class="field">
            <span class="small">{t('fb.line')}</span>
            <select value={lineIdx} onChange={(e) => setLineIdx(Number((e.target as HTMLSelectElement).value))} data-testid="feedback-line">
              <option value={-1}>{t('fb.line.none')}</option>
              {lines.map((l, i) => (
                <option key={i} value={i}>{(l.kind === 'choice' ? '★ ' : l.speaker ? `${l.speaker}: ` : '') + l.text.slice(0, 70)}</option>
              ))}
            </select>
          </label>
        )}
        <label class="field">
          <span class="small">{t('fb.message')}</span>
          <textarea rows={3} value={message} placeholder={t('fb.message.ph')} onInput={(e) => setMessage((e.target as HTMLTextAreaElement).value)} data-testid="feedback-message" />
        </label>
        <div class="row wrap">
          <button type="button" class="btn primary" disabled={sent === 'sending' || sent === 'sent'} onClick={() => void send()} data-testid="feedback-send">⚑ {t('fb.send')}</button>
        </div>
        {sent && sent !== 'sending' && <p class="small good-text" role="status" data-testid="feedback-sent">{t(`fb.sent.${sent}`)}</p>}
        <details class="more-options" data-testid="feedback-copy-box">
          <summary>{t('fb.orCopy')}</summary>
          <label class="field">
            <span class="small">{t('fb.preview')}</span>
            <textarea ref={area} class="feedback-preview" rows={6} readOnly value={text} data-testid="feedback-text" />
          </label>
          <div class="row wrap">
            <button type="button" class="btn" onClick={() => void copy()} data-testid="feedback-copy">📋 {t('fb.copy')}</button>
            {canShare && <button type="button" class="btn" onClick={() => void share()}>📤 {t('fb.share')}</button>}
          </div>
          {status && <p class={`small ${status === 'copied' ? 'good-text' : 'bad-text'}`} role="status">{t(status === 'copied' ? 'fb.copied' : 'fb.copyFail')}</p>}
        </details>
      </div>
    </div>
  );
}
