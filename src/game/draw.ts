import { shuffle } from "@/lib/shuffle";
import type { CardHistory } from "@/types/game";

export function drawCard({ usedCardIds, drawPile }: CardHistory, size: number) {
  if (!drawPile.length) {
    const used = new Set(usedCardIds.filter((id) => id < size));
    usedCardIds = [...used];
    drawPile = shuffle(Array.from({ length: size }, (_, id) => id).filter((id) => !used.has(id)));
  }
  const previous = usedCardIds.at(-1) ?? null;
  if (usedCardIds.length === size) {
    // Draw from the end so the last quarter of the deck repeats last.
    const cutoff = Math.floor(size * 0.75);
    drawPile = [...shuffle(usedCardIds.slice(cutoff)), ...shuffle(usedCardIds.slice(0, cutoff))];
    usedCardIds = [];
  }
  const current = drawPile.at(-1);
  if (current === undefined) throw new Error("Cannot draw from an empty deck");
  return {
    current,
    previous,
    drawPile: drawPile.slice(0, -1),
    usedCardIds: [...usedCardIds, current],
  };
}
