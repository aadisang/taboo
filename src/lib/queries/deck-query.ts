import { queryOptions } from "@tanstack/react-query";
import { capture } from "@/lib/analytics/posthog";
import { deckSchema } from "@/lib/schemas/deck";
import type { Deck } from "@/types/cards";

const deckUrl = "/cards.json";

async function readDeck(response: Response): Promise<Deck> {
  const version = response.headers.get("ETag");
  if (!response.ok || !version) throw new Error("Could not load cards");
  const rows = deckSchema.parse(await response.json());
  return { version, cards: rows.map(([word, traps]) => ({ word, traps })) };
}

async function fetchDeck(signal: AbortSignal, retry: boolean, cache?: Cache): Promise<Deck> {
  const started = performance.now();
  try {
    const response = await fetch(deckUrl, {
      signal: AbortSignal.any([signal, AbortSignal.timeout(10_000)]),
    });
    const copy = cache && response.clone();
    const deck = await readDeck(response);
    if (copy) void cache.put(deckUrl, copy).catch(() => {});
    capture("deck_loaded", {
      outcome: "success",
      retry,
      version: deck.version,
      load_ms: Math.round(performance.now() - started),
    });
    return deck;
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
  queryFn: async ({ signal, client, queryKey }) => {
    const state = client.getQueryState(queryKey);
    const retry = Boolean(state?.fetchFailureCount || state?.errorUpdateCount);
    let cache: Cache | undefined;
    try {
      cache = await caches.open("taboo-deck");
      if (!state?.data && !retry) {
        const saved = await cache.match(deckUrl);
        if (saved) {
          const deck = await readDeck(saved);
          if (!signal.aborted) client.setQueryData(queryKey, deck);
        }
      }
    } catch {
      // An unavailable or invalid local cache must never prevent a fresh load.
    }
    return fetchDeck(signal, retry, cache);
  },
  staleTime: "static",
  // Try the browser cache even when offline, then surface a retry instead of waiting indefinitely.
  networkMode: "always",
  retry: 1,
});
