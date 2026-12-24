import { queryOptions } from "@tanstack/react-query";
import { capture } from "@/lib/analytics/posthog";
import { deckSchema } from "@/lib/schemas/deck";
import type { Deck } from "@/types/cards";

async function fetchDeck(signal: AbortSignal, retry: boolean): Promise<Deck> {
  const started = performance.now();
  try {
    const response = await fetch("/cards.json", {
      signal: AbortSignal.any([signal, AbortSignal.timeout(10_000)]),
    });
    const version = response.headers.get("ETag");
    if (!response.ok || !version) throw new Error("Could not load cards");

    const rows = deckSchema.parse(await response.json());
    const cards = rows.map(([word, traps]) => ({ word, traps }));
    capture("deck_loaded", {
      outcome: "success",
      retry,
      version,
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

export const deckQuery = queryOptions({
  queryKey: ["deck", "current"] as const,
  queryFn: ({ signal, client, queryKey }) => {
    const state = client.getQueryState(queryKey);
    return fetchDeck(signal, Boolean(state?.fetchFailureCount || state?.errorUpdateCount));
  },
  staleTime: "static",
  // Try the browser cache even when offline, then surface a retry instead of waiting indefinitely.
  networkMode: "always",
  retry: 1,
});
