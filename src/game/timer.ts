import type { Timer } from "@/types/round";

export function createTimer(seconds: number): Timer {
  const durationMs = seconds * 1000;
  return { durationMs, deadline: Date.now() + durationMs, pausedAt: null, pausedMs: 0, pauses: 0 };
}

export function getTimeLeftMs(timer: Timer, now = Date.now()) {
  return Math.max(0, timer.deadline - (timer.pausedAt ?? now));
}

export function toggleTimer(current: Timer, now = Date.now()) {
  if (!getTimeLeftMs(current, now)) return null;
  const timer = { ...current };
  if (timer.pausedAt === null) {
    timer.pausedAt = now;
    timer.pauses++;
    return { timer, action: "pause" as const };
  }
  const pauseMs = now - timer.pausedAt;
  timer.deadline += pauseMs;
  timer.pausedMs += pauseMs;
  timer.pausedAt = null;
  return { timer, action: "resume" as const, pauseMs };
}
