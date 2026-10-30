// Swappable spaced-repetition interface. Any scheduler that implements this can replace SM-2.

export type Grade = 0 | 3 | 4 | 5;

export interface SrsState {
  ease: number;
  interval: number; // days
  reps: number;
  due: number; // epoch ms
  lapses: number;
}

export interface Scheduler {
  id: string;
  initial(now: number): SrsState;
  review(state: SrsState, grade: Grade, now: number): SrsState;
}
