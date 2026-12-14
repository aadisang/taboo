import { analyticsEnabled, capture, trackFeature } from "@/lib/analytics";
import type { GameState, InputMethod, SettingsUpdate } from "@/types/game";

function rules({ teams, settings }: SettingsUpdate) {
  return {
    teams: teams.length,
    duration_seconds: settings.timerDuration,
    free_skips: settings.freeSkips,
    points_per_correct: settings.pointsPerCorrect,
    points_per_skip: settings.pointsPerSkip,
  };
}

export function trackSettings(before: SettingsUpdate, after: SettingsUpdate) {
  if (!analyticsEnabled) return;
  const previous = rules(before);
  const next: Record<string, number> = rules(after);
  const changes = Object.entries(previous)
    .filter(([key, value]) => next[key] !== value)
    .map(([key]) => key);
  if (
    before.teams.some((team, index) => after.teams[index] && team.name !== after.teams[index].name)
  ) {
    changes.push("team_names");
  }
  capture("settings_saved", { ...next, changed: changes.length > 0, fields: changes.join(",") });
}

// Keep measurement clocks out of the persisted game and React's render cycle.
function startClock(duration: number) {
  return {
    started: performance.now(),
    durationMs: duration * 1000,
    pausedAt: 0,
    pausedMs: 0,
    pauses: 0,
    lastCardMs: 0,
    correct: 0,
    points: 0,
    skipsInRow: 0,
    longestSkipStreak: 0,
  };
}

let clock: ReturnType<typeof startClock> | undefined;
let firstPlay = true;

export function trackStart(game: GameState, input: InputMethod) {
  if (!analyticsEnabled) return;
  clock = startClock(game.settings.timerDuration);
  const config = rules(game);
  if (game.roundNumber === 1) capture("game_started", config);
  capture("round_started", {
    ...config,
    round: game.roundNumber,
    version: game.deckVersion,
    input,
    first_play: firstPlay,
    time_to_first_round_ms: firstPlay ? Math.round(clock.started) : null,
  });
  firstPlay = false;
}

export function trackPause(pausing: boolean, input: InputMethod) {
  if (!clock) return;
  if (pausing) {
    clock.pausedAt = performance.now();
    clock.pauses++;
    trackFeature("pause", input);
  } else if (clock.pausedAt) {
    const duration = performance.now() - clock.pausedAt;
    clock.pausedMs += duration;
    clock.pausedAt = 0;
    capture("feature_used", { feature: "resume", input, pause_ms: Math.round(duration) });
  }
}

function elapsed(round: ReturnType<typeof startClock>) {
  const active = (round.pausedAt || performance.now()) - round.started - round.pausedMs;
  // A background tab can deliver the timer callback well after expiry.
  return Math.min(round.durationMs, Math.round(active));
}

// The published deck appends each release to the previous one.
function expansion(index: number) {
  if (index < 1280) return "original";
  if (index < 1480) return "200";
  if (index < 1809) return "329";
  return "later";
}

export function trackCard(
  { round, deckVersion }: GameState,
  outcome: "correct" | "skip" | "timeout",
  input: InputMethod | "timer",
  points: number,
) {
  if (!clock || !round) return;
  const activeMs = elapsed(clock);
  const elapsedMs = activeMs - clock.lastCardMs;
  clock.lastCardMs = activeMs;
  clock.points += points;
  if (outcome === "correct") clock.correct++;
  clock.skipsInRow = outcome === "skip" ? clock.skipsInRow + 1 : 0;
  clock.longestSkipStreak = Math.max(clock.longestSkipStreak, clock.skipsInRow);
  capture("card_played", {
    word: round.cards[round.current]?.word ?? null,
    version: deckVersion,
    expansion: expansion(round.current),
    outcome,
    input,
    elapsed_ms: elapsedMs,
    instant_skip: outcome === "skip" && elapsedMs < 2000,
    skip_streak: clock.skipsInRow,
  });
}

export function trackEnd(game: GameState, reason: "timeout" | "reset" | "page_exit") {
  if (!clock || !game.round) return;
  if (reason === "timeout") trackCard(game, "timeout", "timer", 0);
  const scores = game.teams.map((team) => team.score);
  const pausedMs = clock.pausedMs + (clock.pausedAt ? performance.now() - clock.pausedAt : 0);
  const activeMs = elapsed(clock);
  capture(reason === "timeout" ? "round_completed" : "round_abandoned", {
    reason,
    round: game.roundNumber,
    version: game.deckVersion,
    active_ms: activeMs,
    solved_per_minute: activeMs ? (clock.correct * 60_000) / activeMs : null,
    pauses: clock.pauses,
    paused_ms: Math.round(pausedMs),
    correct: clock.correct,
    skips: game.round.skips,
    longest_skip_streak: clock.longestSkipStreak,
    score_delta: clock.points,
    score_spread: Math.max(...scores) - Math.min(...scores),
  });
  clock = undefined;
}
