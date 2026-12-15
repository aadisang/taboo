import { create } from "zustand";
import { remainingMs } from "@/lib/game/round-timer";
import type { RoundTimer } from "@/types/round";

// Only the header needs the ticks. Keep them out of the persisted game store.
export const useSecondsLeft = create<number | null>(() => null);

let timeout: ReturnType<typeof setTimeout> | undefined;

export function stopCountdown() {
  clearTimeout(timeout);
  useSecondsLeft.setState(null);
}

export function syncCountdown(timer: RoundTimer, onExpire: () => void) {
  clearTimeout(timeout);
  function tick() {
    const remaining = remainingMs(timer);
    if (remaining <= 0) return onExpire();
    useSecondsLeft.setState(Math.ceil(remaining / 1000));
    if (timer.pausedAt === null) timeout = setTimeout(tick, remaining % 1000 || 1000);
  }
  tick();
}
