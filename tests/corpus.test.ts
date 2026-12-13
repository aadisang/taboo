import { describe, expect, it } from "vite-plus/test";
import reviewedExpansion from "../corpus/expansion.json";
import { expansionCardTuples } from "@/data/expansion-cards";
import { tabooCards } from "@/data/taboo-cards";
import { isDeck } from "@/lib/schemas/deck";

function normalized(text: string): string {
  return text
    .normalize("NFKD")
    .toUpperCase()
    .replace(/[^A-Z0-9]/g, "");
}

describe("playable corpus", () => {
  it("contains unique targets and five distinct, nonempty traps per card", () => {
    const targets = tabooCards.map(([word]) => normalized(word));
    expect(new Set(targets).size).toBe(targets.length);
    for (const [word, traps] of tabooCards) {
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
    expect(expansionCardTuples).toEqual(reviewedExpansion.map((row) => [row[1], row[2]]));
    expect(tabooCards.slice(-expansionCardTuples.length)).toEqual(expansionCardTuples);
  });

  it("accepts the reviewed deck and rejects broken releases without dropping rows", () => {
    expect(isDeck(tabooCards)).toBe(true);
    expect(isDeck(tabooCards.slice(0, 1))).toBe(false);
    expect(isDeck([...tabooCards, tabooCards[0]])).toBe(false);
    expect(isDeck([...tabooCards, ["NEW", ["A", "B"]]])).toBe(false);
    expect(isDeck([...tabooCards, ["NEW", ["A", "B", "C", "D", "new"]]])).toBe(false);
  });

  it("appends new cards after the original ID range", () => {
    expect(tabooCards[0]?.[0]).toBe("CAT");
    expect(tabooCards[1279]?.[0]).toBe("SLANT");
    expect(tabooCards[1280]?.[0]).toBe(expansionCardTuples[0][0]);
    expect(tabooCards).toHaveLength(1280 + expansionCardTuples.length);
  });
});
