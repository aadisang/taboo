import { expect, it } from "vite-plus/test";
import { cards } from "@/data/cards";
import { deckSchema } from "@/lib/schemas/deck";
import reviewedExpansion from "../../corpus/expansion.json";

function normalized(text: string): string {
  return text
    .normalize("NFKD")
    .toUpperCase()
    .replace(/[^A-Z0-9]/g, "");
}

it("ships the reviewed expansion after the original 1,280 cards without editorial notes", () => {
  expect(cards.slice(1280)).toEqual(reviewedExpansion.map(([, word, traps]) => [word, traps]));
});

it("validates the fallback and catches duplicates hidden by spacing or punctuation", () => {
  expect(deckSchema.parse(cards)).toEqual(cards);
  const targets = cards.map(([word]) => normalized(word));
  expect(new Set(targets).size).toBe(targets.length);
  for (const [word, traps] of cards) {
    const terms = new Set([word, ...traps].map(normalized));
    expect(terms.size, word).toBe(6);
    expect(terms.has(""), word).toBe(false);
  }
});
