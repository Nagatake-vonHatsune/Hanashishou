// Story engine: the only module that talks to inkjs. Turns ink output into plain lines and choices with parsed tags.

import { Story } from 'inkjs';
import { TagSet, splitSpeaker } from './tags';
import type { Band } from '../content/types';

export interface InkLine {
  text: string;
  speaker?: string;
  tags: TagSet;
}

export interface InkChoice {
  index: number;
  text: string;
  tags: TagSet;
}

export interface StepResult {
  lines: InkLine[];
  choices: InkChoice[];
  ended: boolean;
}

export class StoryRunner {
  private story: Story;

  constructor(compiled: Record<string, unknown>) {
    this.story = new Story(compiled as unknown as string);
  }

  /** Jump to a scene knot. The student's current band is passed in as the ink variable `band`. */
  startScene(knot: string, band: Band, memory: Record<string, string> = {}): void {
    this.setVar('band', band);
    // Cross-episode memory: a story that declares VAR mem_<key> = "" gets what earlier episodes remembered.
    for (const [k, v] of Object.entries(memory)) {
      if (this.story.variablesState.GlobalVariableExistsWithName(`mem_${k}`)) this.setVar(`mem_${k}`, v);
    }
    this.story.ChoosePathString(knot);
  }

  /** Run until the next choice point or the end of the scene. */
  step(): StepResult {
    const lines: InkLine[] = [];
    while (this.story.canContinue) {
      const raw = (this.story.Continue() ?? '').trim();
      const tags = new TagSet(this.story.currentTags ?? []);
      if (!raw && !tags.list.length) continue;
      const { speaker, text } = splitSpeaker(raw);
      lines.push({ text, speaker: tags.get('speaker') ?? speaker, tags });
    }
    const choices = this.story.currentChoices.map((c) => ({ index: c.index, text: c.text.trim(), tags: new TagSet(c.tags ?? []) }));
    return { lines, choices, ended: choices.length === 0 };
  }

  choose(index: number): void {
    this.story.ChooseChoiceIndex(index);
  }

  getVar(name: string): unknown {
    return this.story.variablesState.$(name);
  }

  setVar(name: string, value: number | string | boolean): void {
    this.story.variablesState.$(name, value);
  }

  saveState(): string {
    return this.story.state.toJson();
  }

  loadState(json: string): void {
    this.story.state.LoadJson(json);
  }
}
