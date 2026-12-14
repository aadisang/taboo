import { useQuery } from "@tanstack/react-query";
import { useTimer } from "react-timer-hook";
import { deckQuery } from "@/lib/queries/deck";
import { useGameStore } from "@/stores/game";
import { endRound, startRound } from "@/stores/round";

export function useRound() {
  const deck = useQuery(deckQuery);
  const active = useGameStore((s) => s.round !== null);
  const timer = useTimer({ expiryTimestamp: new Date(), autoStart: false, onExpire: endRound });

  function start() {
    if (deck.isError) return void deck.refetch();
    if (!deck.data || active) return;
    const { timerDuration } = useGameStore.getState().settings;
    startRound(deck.data);
    timer.restart(new Date(Date.now() + timerDuration * 1000));
  }

  return {
    active,
    start,
    deckStatus: deck.status,
    timeRemaining: active ? timer.totalSeconds : null,
    isPaused: active && !timer.isRunning,
    togglePause: timer.isRunning ? timer.pause : timer.resume,
  };
}
