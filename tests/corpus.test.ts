import { describe, expect, it } from "vite-plus/test";
import reviewedExpansion from "../corpus/expansion.json";
import { expansion } from "@/data/expansion-cards";
import { cards } from "@/data/cards";
import { deckSchema } from "@/lib/schemas/deck";

function normalized(text: string): string {
  return text
    .normalize("NFKD")
    .toUpperCase()
    .replace(/[^A-Z0-9]/g, "");
}

describe("playable corpus", () => {
  it("contains unique targets and five distinct, nonempty traps per card", () => {
    const targets = cards.map(([word]) => normalized(word));
    expect(new Set(targets).size).toBe(targets.length);
    for (const [word, traps] of cards) {
      expect(word).toBe(word.trim().toUpperCase());
      expect(normalized(word)).not.toBe("");
      expect(traps, word).toHaveLength(5);
      const bans = traps.map(normalized);
      expect(new Set(bans).size, word).toBe(5);
      expect(bans, word).not.toContain("");
      expect(bans, word).not.toContain(normalized(word));
      for (const ban of traps) {
        expect(ban, word).toBe(ban.trim().toUpperCase());
      }
    }
  });

  it("ships exactly the reviewed expansion without its editorial notes", () => {
    expect(expansion).toEqual(reviewedExpansion.map((row) => [row[1], row[2]]));
    expect(cards.slice(-expansion.length)).toEqual(expansion);
  });

  it("accepts the reviewed deck and rejects broken releases without dropping rows", () => {
    expect(deckSchema.parse(cards)).toEqual(cards);
    const [first] = cards;
    expect(deckSchema.safeParse([first]).success).toBe(false);
    expect(deckSchema.safeParse([first, first]).success).toBe(false);
    expect(deckSchema.safeParse([first, ["NEW", ["A", "B"]]]).success).toBe(false);
    expect(deckSchema.safeParse([first, ["NEW", ["A", "B", "C", "D", "new"]]]).success).toBe(false);
  });

  it("appends new cards after the original ID range", () => {
    expect(cards[0]?.[0]).toBe("CAT");
    expect(cards[1279]?.[0]).toBe("SLANT");
    expect(cards[1280]?.[0]).toBe(expansion[0][0]);
    expect(cards).toHaveLength(1280 + expansion.length);
  });
});
