// Feedback sheet: pick a type, optionally a line, write a message; copy or share the generated text.

import { useMemo, useRef, useState } from 'preact/hooks';
import { t } from '../i18n';
import { currentTarget, getProfile } from '../store';
import { buildFeedback, FEEDBACK_TYPES, type FeedbackContext, type FeedbackLine, type FeedbackType } from '.';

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

export function FeedbackSheet({ context, lines = [], onClose }: { context: FeedbackContext; lines?: FeedbackLine[]; onClose: () => void }) {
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
        <label class="field">
          <span class="small">{t('fb.preview')}</span>
          <textarea ref={area} class="feedback-preview" rows={6} readOnly value={text} data-testid="feedback-text" />
        </label>
        <div class="row wrap">
          <button type="button" class="btn primary" onClick={() => void copy()} data-testid="feedback-copy">📋 {t('fb.copy')}</button>
          {canShare && <button type="button" class="btn" onClick={() => void share()}>📤 {t('fb.share')}</button>}
        </div>
        {status && <p class={`small ${status === 'copied' ? 'good-text' : 'bad-text'}`} role="status">{t(status === 'copied' ? 'fb.copied' : 'fb.copyFail')}</p>}
      </div>
    </div>
  );
}
