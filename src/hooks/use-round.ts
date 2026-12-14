import { useQuery } from "@tanstack/react-query";
import { useEffect } from "react";
import { useTimer } from "react-timer-hook";
import { analyticsEnabled } from "@/lib/analytics";
import { trackEnd, trackPause } from "@/lib/game-analytics";
import { deckQuery } from "@/lib/queries/deck";
import { useGameStore } from "@/stores/game";
import { endRound, startRound } from "@/stores/round";
import type { InputMethod } from "@/types/game";

export function useRound() {
  const deck = useQuery(deckQuery);
  const active = useGameStore((s) => s.round !== null);
  const timer = useTimer({ expiryTimestamp: new Date(), autoStart: false, onExpire: endRound });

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
    const { timerDuration } = useGameStore.getState().settings;
    startRound(deck.data, input);
    timer.restart(new Date(Date.now() + timerDuration * 1000));
  }

  return {
    active,
    start,
    deckStatus: deck.status,
    timeRemaining: active ? timer.totalSeconds : null,
    isPaused: active && !timer.isRunning,
    togglePause: (input: InputMethod) => {
      trackPause(timer.isRunning, input);
      if (timer.isRunning) timer.pause();
      else timer.resume();
    },
  };
}
