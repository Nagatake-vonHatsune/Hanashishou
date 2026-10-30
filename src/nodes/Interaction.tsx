// The bottom action bar: Continue, choices, speak-aloud prompts, minigames and scene end. Thumb-reachable.

import { useContext } from 'preact/hooks';
import { bi, cs, t } from '../i18n';
import { minigames } from '../minigames/registry';
import { getProfile } from '../store';
import { PlayContext } from './context';
import type { Interaction as I, Player } from '../app/player';
import type { SpeakRating } from '../level';

export function InteractionBar({ interaction, player, onFinish }: { interaction: I; player: Player; onFinish: () => void }) {
  const ctx = useContext(PlayContext);
  switch (interaction.kind) {
    case 'continue':
      return (
        <button type="button" class="btn primary wide" onClick={() => player.advance()} data-testid="continue">
          {interaction.start ? `▶ ${t('play.start')}` : `${t('common.continue')} ▶`}
        </button>
      );
    case 'choices': {
      const band = getProfile().level.band;
      return (
        <div class="choices">
          <div class="choices-head">
            {interaction.mode === 'predict' ? `🔮 ${t('predict.prompt')}` : interaction.mode === 'recall' ? `🧠 ${t('recall.prompt')}` : `💬 ${t('choice.prompt')}`}
          </div>
          {interaction.choices.map((c) => {
            const tone = c.tags.get('tone');
            const lvl = c.tags.num('lvl');
            return (
              <button key={c.index} type="button" class="choice" onClick={() => player.choose(c)} data-testid="choice">
                <span class="choice-text">{c.text}</span>
                <span class="choice-meta">
                  {tone && <span class={`tone tone-${tone}`}>{cs(`tone.${tone}`)}</span>}
                  {interaction.stretch && lvl && lvl > band && <span class="stretch-tag">⚡ {t('stretch.label')}</span>}
                </span>
              </button>
            );
          })}
        </div>
      );
    }
    case 'speak':
      return <SpeakAloud text={interaction.text} onRate={(r) => player.rateSpeech(r)} />;
    case 'game': {
      const data = ctx.pack.minigames[interaction.gameId];
      const mod = data && minigames[data.type];
      if (!mod) {
        return (
          <button type="button" class="btn wide" onClick={() => player.finishGame({ score: 1, mistakes: [] })}>
            {t('game.missing')} · {t('common.continue')}
          </button>
        );
      }
      const Game = mod.component;
      const hint = bi(interaction.hintKey, ctx.supportLang, ctx.packId);
      return <Game key={interaction.gameId} data={data} hint={hint.en === interaction.hintKey ? undefined : hint} say={ctx.say} pack={ctx.pack} supportLang={ctx.supportLang} onDone={(r) => player.finishGame(r)} />;
    }
    case 'scene-end':
      return interaction.last ? (
        <button type="button" class="btn primary wide" onClick={onFinish} data-testid="finish">
          🦁 {t('play.seeResults')}
        </button>
      ) : (
        <button type="button" class="btn primary wide" onClick={() => player.nextScene()} data-testid="next-scene">
          {t('play.nextScene')} ▶
        </button>
      );
  }
}

/** Speak-aloud prompt (SPEC 5): say the line, then self-rate. The game does not listen. */
function SpeakAloud({ text, onRate }: { text: string; onRate: (r: SpeakRating) => void }) {
  const { say, canSpeak } = useContext(PlayContext);
  return (
    <div class="speak">
      <div class="speak-head">🗣️ {t('speak.prompt')}</div>
      <p class="speak-text">{text}</p>
      {canSpeak && (
        <div class="row">
          <button type="button" class="btn ghost" onClick={() => say(text)}>🔊 {t('speak.hear')}</button>
          <button type="button" class="btn ghost" onClick={() => say(text, true)}>🐢 {t('speech.slow')}</button>
        </div>
      )}
      <div class="speak-rate-label">{t('speak.howDidItGo')}</div>
      <div class="row rate">
        <button type="button" class="btn" onClick={() => onRate('smooth')} data-testid="rate">😀 {t('speak.smooth')}</button>
        <button type="button" class="btn" onClick={() => onRate('hesitated')}>😅 {t('speak.hesitated')}</button>
        <button type="button" class="btn" onClick={() => onRate('skipped')}>⏭ {t('speak.skipped')}</button>
      </div>
    </div>
  );
}
