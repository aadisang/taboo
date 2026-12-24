import * as z from "zod/mini";

const word = z.string().check(z.trim(), z.minLength(1), z.maxLength(80), z.toUpperCase());
const traps = z.readonly(z.tuple([word, word, word, word, word]));

export const cardSchema = z.readonly(
  z.tuple([word, traps]).check(z.refine(([target, bans]) => new Set([target, ...bans]).size === 6)),
);

export const deckSchema = z.array(cardSchema).check(
  z.minLength(2),
  z.refine((cards) => new Set(cards.map(([target]) => target)).size === cards.length),
);
