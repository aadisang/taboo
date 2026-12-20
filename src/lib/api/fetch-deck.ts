import { capture } from "@/lib/analytics/posthog";
import type { CardRow, Deck } from "@/types/cards";

export async function fetchDeck(signal: AbortSignal, retry: boolean): Promise<Deck> {
  const started = performance.now();
  try {
    const response = await fetch("/cards.json", {
      signal: AbortSignal.any([signal, AbortSignal.timeout(10_000)]),
    });
    const version = response.headers.get("ETag");
    if (!response.ok || !version) throw new Error("Could not load cards");

    const rows: CardRow[] = await response.json();
    const cards = rows.map(([word, traps]) => ({ word, traps }));
    capture("deck_loaded", {
      outcome: "success",
      retry,
      version,
      source: response.headers.get("X-Deck-Source"),
      load_ms: Math.round(performance.now() - started),
    });
    return { version, cards };
  } catch (error) {
    if (!signal.aborted) {
      capture("deck_loaded", {
        outcome: "failure",
        retry,
        load_ms: Math.round(performance.now() - started),
      });
    }
    throw error;
  }
}
