import type { CardRow, Deck } from "@/types/cards";

export async function fetchDeck(signal: AbortSignal): Promise<Deck> {
  const response = await fetch("/cards.json", {
    signal: AbortSignal.any([signal, AbortSignal.timeout(10_000)]),
  });
  const version = response.headers.get("ETag");
  if (!response.ok || !version) throw new Error("Could not load cards");

  const rows: CardRow[] = await response.json();
  return { version, cards: rows.map(([word, traps]) => ({ word, traps })) };
}
