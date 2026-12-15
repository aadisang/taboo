import type { GameState } from "@/types/game";
import { shuffle } from "@/utils/shuffle";

export function drawCard(state: GameState, size: number) {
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
