import type { Timer } from "@/types/round";

export function createTimer(seconds: number): Timer {
  const durationMs = seconds * 1000;
  return { durationMs, deadline: Date.now() + durationMs, pausedAt: null, pausedMs: 0, pauses: 0 };
}

export function getTimeLeftMs(timer: Timer, now = Date.now()) {
  return Math.max(0, timer.deadline - (timer.pausedAt ?? now));
}

export function toggleTimer(timer: Timer, now: number): Timer {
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
