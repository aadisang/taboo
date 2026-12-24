import { castDraft } from "immer";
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
  const { round, settings } = useGame.getState();
  if (round) return;
  const timer = createTimer(settings.timerDuration);
  useGame.setState((game) => {
    if (game.deckVersion !== version) {
      game.deckVersion = version;
      game.usedCardIds = [];
      game.drawPile = [];
    }
    game.roundNumber++;
    game.round = {
      cards: castDraft(cards),
      ...drawCard(game, cards.length),
      showPrevious: false,
      timer,
      remainingAtDrawMs: timer.durationMs,
      correct: 0,
      skips: 0,
      skipStreak: 0,
      longestSkipStreak: 0,
      scoreChange: 0,
    };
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
  const change = toggleTimer(round.timer);
  if (!change) return endRound();
  useGame.setState({ round: { ...round, timer: change.timer, showPrevious: false } });
  updateCountdown(change.timer, endRound);
  trackFeature(change.action, input, change.pauseMs);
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
  useGame.setState((draft) => {
    const next = draft.round;
    const team = draft.teams[draft.currentTeamIndex];
    if (!next || !team) return;
    team.score += points;
    if (correct) next.correct++;
    else next.skips++;
    next.scoreChange += points;
    next.skipStreak = skipStreak;
    next.longestSkipStreak = Math.max(next.longestSkipStreak, skipStreak);
    next.remainingAtDrawMs = timeLeftMs;
    Object.assign(next, drawCard(draft, round.cards.length));
  });
  trackCard(game, { outcome, input, timeLeftMs, skipStreak });
}
