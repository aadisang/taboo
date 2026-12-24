import type { Card } from "./cards";

export type RoundStatus = "idle" | "playing" | "paused";
export type CardOutcome = "correct" | "skip";

export type RoundTimer = {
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
  previewing: boolean;
  timer: RoundTimer;
  remainingAtDrawMs: number;
  correct: number;
  skips: number;
  skipStreak: number;
  longestSkipStreak: number;
  scoreDelta: number;
};
