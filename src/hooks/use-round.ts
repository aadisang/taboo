import { useQuery } from "@tanstack/react-query";
import { useEffect, useState } from "react";
import { analyticsEnabled } from "@/lib/analytics";
import { trackEnd, trackPause } from "@/lib/game-analytics";
import { deckQuery } from "@/lib/queries/deck";
import { useGameStore } from "@/stores/game";
import { endRound, startRound } from "@/stores/round";
import type { InputMethod } from "@/types/game";

export function useRound() {
  const deck = useQuery(deckQuery);
  const active = useGameStore((s) => s.round !== null);
  const [timer, setTimer] = useState({ deadline: 0, remaining: 0 });
  const isPaused = active && !timer.deadline;

  useEffect(() => {
    if (!active || !timer.deadline) return;
    // Schedule the next visible second against the deadline, even after tab throttling.
    const next = timer.deadline - (Math.ceil(timer.remaining / 1000) - 1) * 1000;
    const timeout = window.setTimeout(() => {
      const remaining = timer.deadline - Date.now();
      if (remaining <= 0) endRound();
      else setTimer({ deadline: timer.deadline, remaining });
    }, next - Date.now());
    return () => window.clearTimeout(timeout);
  }, [active, timer]);

  useEffect(() => {
    if (!analyticsEnabled || !active) return;
    function onHide(event: PageTransitionEvent) {
      if (!event.persisted) trackEnd(useGameStore.getState(), "page_exit");
    }
    window.addEventListener("pagehide", onHide);
    return () => window.removeEventListener("pagehide", onHide);
  }, [active]);

  function start(input: InputMethod) {
    if (deck.isError) return void deck.refetch();
    if (!deck.data || active) return;
    const remaining = useGameStore.getState().settings.timerDuration * 1000;
    startRound(deck.data, input);
    setTimer({ deadline: Date.now() + remaining, remaining });
  }

  return {
    active,
    start,
    deckStatus: deck.status,
    timeRemaining: active ? Math.ceil(timer.remaining / 1000) : null,
    isPaused,
    togglePause: (input: InputMethod) => {
      const now = Date.now();
      if (!isPaused && timer.deadline <= now) return endRound();
      trackPause(!isPaused, input);
      setTimer(
        isPaused
          ? { deadline: now + timer.remaining, remaining: timer.remaining }
          : { deadline: 0, remaining: timer.deadline - now },
      );
    },
  };
}
