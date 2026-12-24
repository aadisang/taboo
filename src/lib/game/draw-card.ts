import type { CardHistory } from "@/types/game";
import { shuffle } from "@/utils/shuffle";

export function drawCard({ usedCardIds, remaining }: CardHistory, size: number) {
  if (!remaining.length) {
    // Restored IDs can only be checked against the deck once it has loaded.
    const used = new Set(usedCardIds.filter((id) => id < size));
    usedCardIds = [...used];
    remaining = shuffle(Array.from({ length: size }, (_, i) => i).filter((id) => !used.has(id)));
  }
  const previous = usedCardIds.at(-1) ?? null;
  if (usedCardIds.length === size) {
    // Pop older cards first when recycling a completed deck.
    const cutoff = Math.floor(size * 0.75);
    remaining = [...shuffle(usedCardIds.slice(cutoff)), ...shuffle(usedCardIds.slice(0, cutoff))];
    usedCardIds = [];
  }
  const current = remaining.at(-1);
  if (current === undefined) throw new Error("Cannot draw from an empty deck");
  return {
    current,
    previous,
    remaining: remaining.slice(0, -1),
    usedCardIds: [...usedCardIds, current],
  };
}
