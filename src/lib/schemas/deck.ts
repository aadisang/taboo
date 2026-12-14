import { z } from "zod";

const word = z.string().trim().min(1).max(80).toUpperCase();
const traps = z.tuple([word, word, word, word, word]).readonly();

export const cardSchema = z
  .tuple([word, traps])
  .refine(([target, bans]) => new Set([target, ...bans]).size === 6)
  .readonly();

export const deckSchema = z
  .array(cardSchema)
  .min(2)
  .refine((cards) => new Set(cards.map(([target]) => target)).size === cards.length);
