import { create } from "zustand";
import { getTimeLeftMs } from "@/game/timer";
import type { Timer } from "@/types/round";

export const useSecondsLeft = create<number | null>(() => null);

let timeout: ReturnType<typeof setTimeout> | undefined;

export function stopCountdown() {
  clearTimeout(timeout);
  useSecondsLeft.setState(null);
}

export function updateCountdown(timer: Timer, onExpire: () => void) {
  clearTimeout(timeout);
  function tick() {
    const timeLeftMs = getTimeLeftMs(timer);
    if (timeLeftMs <= 0) return onExpire();
    useSecondsLeft.setState(Math.ceil(timeLeftMs / 1000));
    if (timer.pausedAt === null) timeout = setTimeout(tick, timeLeftMs % 1000 || 1000);
  }
  tick();
}
