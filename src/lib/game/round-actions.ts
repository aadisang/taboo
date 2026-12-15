import { castDraft } from "immer";
import { trackFeature } from "@/lib/analytics/game-events";
import { trackCard, trackRoundEnd, trackRoundStart } from "@/lib/analytics/round-events";
import { stopCountdown, syncCountdown } from "@/stores/countdown-store";
import { useGameStore } from "@/stores/game-store";
import type { Deck } from "@/types/cards";
import type { InputMethod } from "@/types/game";
import type { CardOutcome } from "@/types/round";
import { drawCard } from "./draw-card";
import { createRoundTimer, remainingMs, toggleTimer } from "./round-timer";

export function startRound({ version, cards }: Deck, input: InputMethod = "button") {
  const { round, settings } = useGameStore.getState();
  if (round) return;
  const timer = createRoundTimer(settings.timerDuration);
  useGameStore.setState((state) => {
    if (state.deckVersion !== version) {
      state.deckVersion = version;
      state.usedCardIds = [];
      state.remaining = [];
    }
    const previous = state.usedCardIds.at(-1) ?? null;
    state.round = {
      cards: castDraft(cards),
      current: drawCard(state, cards.length),
      previous,
      previewing: false,
      timer,
      cardStartedMs: 0,
      correct: 0,
      skips: 0,
      skipStreak: 0,
      longestSkipStreak: 0,
      scoreDelta: 0,
    };
    state.roundNumber++;
  });
  syncCountdown(timer, endRound);
  trackRoundStart(useGameStore.getState(), input);
}

function endRound() {
  const game = useGameStore.getState();
  if (!game.round) return;
  stopCountdown();
  useGameStore.setState({
    currentTeamIndex: (game.currentTeamIndex + 1) % game.teams.length,
    round: null,
  });
  trackRoundEnd(game, "timeout");
}

export function togglePause(input: InputMethod) {
  const { round } = useGameStore.getState();
  if (!round) return;
  const now = Date.now();
  if (!remainingMs(round.timer, now)) return endRound();
  const timer = toggleTimer(round.timer, now);
  useGameStore.setState({ round: { ...round, timer, previewing: false } });
  syncCountdown(timer, endRound);
  if (timer.pausedAt === null) trackFeature("resume", input, timer.pausedMs - round.timer.pausedMs);
  else trackFeature("pause", input);
}

export function togglePrevious() {
  const { round } = useGameStore.getState();
  if (!round || round.timer.pausedAt === null || round.previous === null) return;
  useGameStore.setState({ round: { ...round, previewing: !round.previewing } });
  if (!round.previewing) trackFeature("previous", "shortcut");
}

export function playCard(outcome: CardOutcome, input: InputMethod) {
  const game = useGameStore.getState();
  const { round, settings } = game;
  if (!round || round.timer.pausedAt !== null) return;
  const remaining = remainingMs(round.timer);
  if (!remaining) return endRound();
  const activeMs = round.timer.durationMs - remaining;
  const correct = outcome === "correct";
  const penalty = round.skips < settings.freeSkips ? 0 : settings.pointsPerSkip;
  const points = correct ? settings.pointsPerCorrect : -penalty;
  const skipStreak = correct ? 0 : round.skipStreak + 1;
  useGameStore.setState((state) => {
    const team = state.teams[state.currentTeamIndex];
    if (!state.round || !team) return;
    team.score += points;
    const next = state.round;
    if (correct) next.correct++;
    else next.skips++;
    next.scoreDelta += points;
    next.skipStreak = skipStreak;
    next.longestSkipStreak = Math.max(next.longestSkipStreak, skipStreak);
    next.cardStartedMs = activeMs;
    next.previous = next.current;
    next.current = drawCard(state, next.cards.length);
  });
  trackCard(game, { outcome, input, activeMs, skipStreak });
}
