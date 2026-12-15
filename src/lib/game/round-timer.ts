import type { RoundTimer } from "@/types/round";

export function createRoundTimer(seconds: number): RoundTimer {
  const durationMs = seconds * 1000;
  return { durationMs, deadline: Date.now() + durationMs, pausedAt: null, pausedMs: 0, pauses: 0 };
}

export function remainingMs(timer: RoundTimer, now = Date.now()) {
  return Math.max(0, timer.deadline - (timer.pausedAt ?? now));
}

export function toggleTimer(timer: RoundTimer, now: number): RoundTimer {
  if (timer.pausedAt === null) {
    return { ...timer, pausedAt: now, pauses: timer.pauses + 1 };
  }
  const pauseMs = now - timer.pausedAt;
  return {
    ...timer,
    deadline: timer.deadline + pauseMs,
    pausedMs: timer.pausedMs + pauseMs,
    pausedAt: null,
  };
}
