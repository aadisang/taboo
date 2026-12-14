import { castDraft } from "immer";
import { trackFeature } from "@/lib/analytics";
import { trackCard, trackEnd, trackStart } from "@/lib/game-analytics";
import type { Deck } from "@/types/cards";
import type { GameState, InputMethod } from "@/types/game";
import { shuffle } from "@/utils/shuffle";
import { useGameStore } from "./game";

function draw(state: GameState, size: number) {
  if (!state.remaining.length) {
    const used = new Set(state.usedCardIds);
    const fresh = Array.from({ length: size }, (_, i) => i).filter((id) => !used.has(id));
    if (fresh.length) {
      state.remaining = shuffle(fresh);
    } else {
      // Pop older cards first when recycling a completed deck.
      const cutoff = Math.floor(size * 0.75);
      state.remaining = [
        ...shuffle(state.usedCardIds.slice(cutoff)),
        ...shuffle(state.usedCardIds.slice(0, cutoff)),
      ];
      state.usedCardIds = [];
    }
  }
  const next = state.remaining.pop();
  if (next === undefined) throw new Error("Cannot draw from an empty deck");
  state.usedCardIds.push(next);
  return next;
}

export function startRound({ version, cards }: Deck, input: InputMethod = "button") {
  if (useGameStore.getState().round) return;
  useGameStore.setState((state) => {
    if (state.deckVersion !== version) {
      state.deckVersion = version;
      state.usedCardIds = [];
      state.remaining = [];
    }
    const previous = state.usedCardIds.at(-1) ?? null;
    state.round = {
      cards: castDraft(cards),
      current: draw(state, cards.length),
      previous,
      skips: 0,
      previewing: false,
    };
    state.roundNumber++;
  });
  trackStart(useGameStore.getState(), input);
}

export function endRound() {
  const game = useGameStore.getState();
  if (!game.round) return;
  useGameStore.setState((state) => {
    state.currentTeamIndex = (state.currentTeamIndex + 1) % state.teams.length;
    state.round = null;
  });
  trackEnd(game, "timeout");
}

export function togglePrevious() {
  useGameStore.setState(({ round }) => {
    if (round && round.previous !== null) round.previewing = !round.previewing;
  });
  if (useGameStore.getState().round?.previewing) trackFeature("previous", "shortcut");
}

function play(result: "correct" | "skip", input: InputMethod) {
  const before = useGameStore.getState();
  let points = 0;
  useGameStore.setState((state) => {
    const { round, settings } = state;
    const team = state.teams[state.currentTeamIndex];
    if (!round || !team) return;

    if (result === "correct") {
      points = settings.pointsPerCorrect;
    } else {
      if (round.skips >= settings.freeSkips) points = -settings.pointsPerSkip;
      round.skips++;
    }
    team.score += points;
    round.previous = round.current;
    round.current = draw(state, round.cards.length);
    round.previewing = false;
  });
  trackCard(before, result, input, points);
}

export const correct = (input: InputMethod = "button") => play("correct", input);
export const skip = (input: InputMethod = "button") => play("skip", input);
