import type { z } from "zod";
import type { cardSchema } from "@/lib/schemas/deck";

// Compact storage format shared by Global Config, the fallback and /cards.json.
export type CardRow = z.infer<typeof cardSchema>;
export type Card = { word: string; traps: CardRow[1] };
export type Deck = { version: string; cards: Card[] };
