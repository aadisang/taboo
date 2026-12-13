import { isDeck } from "@/lib/schemas/deck";

export async function fetchDeck() {
  const response = await fetch("/cards.json", { signal: AbortSignal.timeout(10_000) });
  if (!response.ok) throw new Error("Could not load cards");

  const version = response.headers.get("ETag");
  const cards: unknown = await response.json();
  if (!version || !isDeck(cards)) throw new Error("Invalid deck");
  return { cards, version };
}
