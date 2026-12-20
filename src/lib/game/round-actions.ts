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
  const game = useGameStore.getState();
  if (game.round) return;
  const history = game.deckVersion === version ? game : { usedCardIds: [], remaining: [] };
  const { current, previous, ...next } = drawCard(history, cards.length);
  const timer = createRoundTimer(game.settings.timerDuration);
  useGameStore.setState({
    ...next,
    deckVersion: version,
    roundNumber: game.roundNumber + 1,
    round: {
      cards,
      current,
      previous,
      previewing: false,
      timer,
      cardStartedMs: 0,
      correct: 0,
      skips: 0,
      skipStreak: 0,
      longestSkipStreak: 0,
      scoreDelta: 0,
    },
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

export function togglePrevious(input: InputMethod) {
  const { round } = useGameStore.getState();
  if (!round || round.timer.pausedAt === null || round.previous === null) return;
  useGameStore.setState({ round: { ...round, previewing: !round.previewing } });
  if (!round.previewing) trackFeature("previous", input);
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
  const { current, previous, ...history } = drawCard(game, round.cards.length);
  useGameStore.setState({
    ...history,
    teams:
      points === 0
        ? game.teams
        : game.teams.map((team, index) =>
            index === game.currentTeamIndex ? { ...team, score: team.score + points } : team,
          ),
    round: {
      ...round,
      previous,
      current,
      correct: round.correct + (correct ? 1 : 0),
      skips: round.skips + (correct ? 0 : 1),
      scoreDelta: round.scoreDelta + points,
      skipStreak,
      longestSkipStreak: Math.max(round.longestSkipStreak, skipStreak),
      cardStartedMs: activeMs,
    },
  });
  trackCard(game, { outcome, input, activeMs, skipStreak });
}
