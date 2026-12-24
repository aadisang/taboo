import type { z } from "zod";
import type { cardSchema } from "@/schema/deck";

export type CardRow = z.infer<typeof cardSchema>;
export type Card = { word: string; traps: CardRow[1] };
export type Deck = { version: string; cards: Card[] };
