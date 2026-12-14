import { castDraft } from "immer";
import type { Deck } from "@/types/cards";
import type { GameState } from "@/types/game";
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

export function startRound({ version, cards }: Deck) {
  useGameStore.setState((state) => {
    if (state.round) return;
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
}

export function endRound() {
  useGameStore.setState((state) => {
    if (!state.round) return;
    state.currentTeamIndex = (state.currentTeamIndex + 1) % state.teams.length;
    state.round = null;
  });
}

export function togglePrevious() {
  useGameStore.setState(({ round }) => {
    if (round && round.previous !== null) round.previewing = !round.previewing;
  });
}

function play(result: "correct" | "skip") {
  useGameStore.setState((state) => {
    const { round, settings } = state;
    const team = state.teams[state.currentTeamIndex];
    if (!round || !team) return;

    if (result === "correct") {
      team.score += settings.pointsPerCorrect;
    } else {
      if (round.skips >= settings.freeSkips) team.score -= settings.pointsPerSkip;
      round.skips++;
    }
    round.previous = round.current;
    round.current = draw(state, round.cards.length);
    round.previewing = false;
  });
}

export const correct = () => play("correct");
export const skip = () => play("skip");
