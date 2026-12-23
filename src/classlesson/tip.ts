// The teacher tip of a class-lesson part, on the screen and in the teacher booklet.
import { t, tTarget } from '../i18n';

/** Teacher tips that name the learnt language or its exam. */
const TARGET_TIPS = new Set(['warmup', 'trouble', 'check']);
export const stageTip = (stage: string) => (TARGET_TIPS.has(stage) ? tTarget(`classlesson.tip.${stage}`) : t(`classlesson.tip.${stage}`));
