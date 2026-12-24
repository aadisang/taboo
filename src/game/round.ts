import { trackFeature } from "@/analytics/game";
import { trackCard, trackRoundEnd, trackRoundStart } from "@/analytics/round";
import { stopCountdown, updateCountdown } from "@/store/countdown";
import { useGame } from "@/store/game";
import type { Deck } from "@/types/cards";
import type { InputMethod } from "@/types/game";
import type { CardOutcome } from "@/types/round";
import { drawCard } from "./draw";
import { createTimer, getTimeLeftMs, toggleTimer } from "./timer";

export function startRound({ version, cards }: Deck, input: InputMethod) {
  const game = useGame.getState();
  if (game.round) return;
  const history = game.deckVersion === version ? game : { usedCardIds: [], drawPile: [] };
  const { current, previous, ...next } = drawCard(history, cards.length);
  const timer = createTimer(game.settings.timerDuration);
  useGame.setState({
    ...next,
    deckVersion: version,
    roundNumber: game.roundNumber + 1,
    round: {
      cards,
      current,
      previous,
      showPrevious: false,
      timer,
      remainingAtDrawMs: timer.durationMs,
      correct: 0,
      skips: 0,
      skipStreak: 0,
      longestSkipStreak: 0,
      scoreChange: 0,
    },
  });
  updateCountdown(timer, endRound);
  trackRoundStart(useGame.getState(), input);
}

function endRound() {
  const game = useGame.getState();
  if (!game.round) return;
  stopCountdown();
  useGame.setState({
    currentTeamIndex: (game.currentTeamIndex + 1) % game.teams.length,
    round: null,
  });
  trackRoundEnd(game, "timeout");
}

export function togglePause(input: InputMethod) {
  const { round } = useGame.getState();
  if (!round) return;
  const now = Date.now();
  if (!getTimeLeftMs(round.timer, now)) return endRound();
  const timer = toggleTimer(round.timer, now);
  useGame.setState({ round: { ...round, timer, showPrevious: false } });
  updateCountdown(timer, endRound);
  if (round.timer.pausedAt === null) trackFeature("pause", input);
  else trackFeature("resume", input, now - round.timer.pausedAt);
}

export function togglePreview(input: InputMethod) {
  const { round } = useGame.getState();
  if (!round || round.timer.pausedAt === null || round.previous === null) return;
  useGame.setState({ round: { ...round, showPrevious: !round.showPrevious } });
  if (!round.showPrevious) trackFeature("previous", input);
}

export function playCard(outcome: CardOutcome, input: InputMethod) {
  const game = useGame.getState();
  const { round, settings } = game;
  if (!round || round.timer.pausedAt !== null) return;
  const timeLeftMs = getTimeLeftMs(round.timer);
  if (!timeLeftMs) return endRound();
  const correct = outcome === "correct";
  const penalty = round.skips < settings.freeSkips ? 0 : settings.pointsPerSkip;
  const points = correct ? settings.pointsPerCorrect : -penalty;
  const skipStreak = correct ? 0 : round.skipStreak + 1;
  const { current, previous, ...history } = drawCard(game, round.cards.length);
  useGame.setState({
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
      scoreChange: round.scoreChange + points,
      skipStreak,
      longestSkipStreak: Math.max(round.longestSkipStreak, skipStreak),
      remainingAtDrawMs: timeLeftMs,
    },
  });
  trackCard(game, { outcome, input, timeLeftMs, skipStreak });
}
