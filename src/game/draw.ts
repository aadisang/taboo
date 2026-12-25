import { shuffle } from "@/lib/shuffle";
import type { CardHistory } from "@/types/game";

export function drawCard(history: CardHistory, size: number) {
  if (!history.drawPile.length) {
    const used = new Set(history.usedCardIds.filter((id) => id < size));
    history.usedCardIds = [...used];
    if (used.size < size) {
      const ids = Array.from({ length: size }, (_, id) => id);
      history.drawPile = shuffle(ids.filter((id) => !used.has(id)));
    }
  }
  const previous = history.usedCardIds.at(-1) ?? null;
  if (!history.drawPile.length) {
    // Draw from the end so the last quarter of the deck repeats last.
    const cutoff = Math.floor(size * 0.75);
    const ids = history.usedCardIds;
    history.drawPile = [...shuffle(ids.slice(cutoff)), ...shuffle(ids.slice(0, cutoff))];
    history.usedCardIds = [];
  }
  const current = history.drawPile.pop();
  if (current === undefined) throw new Error("Cannot draw from an empty deck");
  history.usedCardIds.push(current);
  return { current, previous };
}
