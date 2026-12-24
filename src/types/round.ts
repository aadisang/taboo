import type { Card } from "./cards";

export type RoundStatus = "idle" | "playing" | "paused";
export type CardOutcome = "correct" | "skip";

export type Timer = {
  durationMs: number;
  deadline: number;
  pausedAt: number | null;
  pausedMs: number;
  pauses: number;
};

export type Round = {
  cards: Card[];
  current: number;
  previous: number | null;
  showPrevious: boolean;
  timer: Timer;
  remainingAtDrawMs: number;
  correct: number;
  skips: number;
  skipStreak: number;
  longestSkipStreak: number;
  scoreChange: number;
};
