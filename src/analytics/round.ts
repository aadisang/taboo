import { getTimeLeftMs } from "@/game/timer";
import { useGame } from "@/store/game";
import type { CardPlay } from "@/types/analytics";
import type { GameState, InputMethod } from "@/types/game";
import { gameProperties } from "./game";
import { analyticsEnabled, capture } from "./posthog";

let firstPlay = true;

function onPageHide(event: PageTransitionEvent) {
  if (!event.persisted) trackRoundEnd(useGame.getState(), "page_exit");
}

export function trackRoundStart(game: GameState, input: InputMethod) {
  if (!analyticsEnabled) return;
  window.addEventListener("pagehide", onPageHide);
  const config = gameProperties(game);
  if (game.roundNumber === 1) capture("game_started", config);
  capture("round_started", {
    ...config,
    // Keep pre-migration session IDs out of browser retention cohorts.
    identity_scope: "browser",
    round: game.roundNumber,
    version: game.deckVersion,
    input,
    first_play: firstPlay,
    time_to_first_round_ms: firstPlay ? Math.round(performance.now()) : null,
  });
  firstPlay = false;
}

// Each release added cards to the end of the deck.
function cardGroup(index: number) {
  if (index < 1280) return "original";
  if (index < 1480) return "200";
  if (index < 1809) return "329";
  return "later";
}

export function trackCard({ round, deckVersion }: GameState, play: CardPlay) {
  if (!analyticsEnabled || !round) return;
  const elapsedMs = round.remainingAtDrawMs - play.timeLeftMs;
  capture("card_played", {
    word: round.cards[round.current]?.word ?? null,
    version: deckVersion,
    expansion: cardGroup(round.current),
    outcome: play.outcome,
    input: play.input,
    elapsed_ms: elapsedMs,
    instant_skip: play.outcome === "skip" && elapsedMs < 2000,
    skip_streak: play.skipStreak,
  });
}

export function trackRoundEnd(game: GameState, reason: "timeout" | "reset" | "page_exit") {
  const { round } = game;
  if (!analyticsEnabled || !round) return;
  window.removeEventListener("pagehide", onPageHide);
  const { timer } = round;
  const now = Date.now();
  const activeMs = timer.durationMs - getTimeLeftMs(timer, now);
  if (reason === "timeout") {
    trackCard(game, { outcome: "timeout", input: "timer", timeLeftMs: 0, skipStreak: 0 });
  }
  const scores = game.teams.map((team) => team.score);
  capture(reason === "timeout" ? "round_completed" : "round_abandoned", {
    reason,
    round: game.roundNumber,
    version: game.deckVersion,
    active_ms: activeMs,
    solved_per_minute: activeMs ? (round.correct * 60_000) / activeMs : null,
    pauses: timer.pauses,
    paused_ms: timer.pausedMs + (timer.pausedAt === null ? 0 : now - timer.pausedAt),
    correct: round.correct,
    skips: round.skips,
    longest_skip_streak: round.longestSkipStreak,
    score_delta: round.scoreChange,
    score_spread: Math.max(...scores) - Math.min(...scores),
  });
}
