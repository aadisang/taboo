import { queryOptions } from "@tanstack/react-query";
import { capture } from "@/analytics/posthog";
import { deckSchema } from "@/schema/deck";
import type { Deck } from "@/types/cards";

const deckUrl = "/cards.json";

async function readDeck(response: Response): Promise<Deck> {
  const version = response.headers.get("ETag");
  if (!response.ok || !version) throw new Error("Cannot load the cards.");
  const rows = deckSchema.parse(await response.json());
  return { version, cards: rows.map(([word, traps]) => ({ word, traps })) };
}

async function openCache() {
  try {
    return await caches.open("taboo-deck");
  } catch {
    return undefined;
  }
}

async function fetchDeck(
  signal: AbortSignal,
  retry: boolean,
  cache: Promise<Cache | undefined>,
): Promise<Deck> {
  const started = performance.now();
  let version: string | undefined;
  try {
    const response = await fetch(deckUrl, {
      signal: AbortSignal.any([signal, AbortSignal.timeout(10_000)]),
    });
    const copy = response.clone();
    const deck = await readDeck(response);
    version = deck.version;
    if (!signal.aborted) void cache.then((store) => store?.put(deckUrl, copy)).catch(() => {});
    return deck;
  } finally {
    if (!signal.aborted) {
      capture("deck_loaded", {
        ...(version ? { outcome: "success", version } : { outcome: "failure" }),
        retry,
        load_ms: Math.round(performance.now() - started),
      });
    }
  }
}

export const deckQuery = queryOptions({
  queryKey: ["deck", "current"] as const,
  queryFn: ({ signal, client, queryKey }) => {
    const state = client.getQueryState(queryKey);
    const retry = Boolean(state?.fetchFailureCount || state?.errorUpdateCount);
    const cache = openCache();

    // A slow cache read must not replace a new deck.
    if (!state?.data && !retry) {
      void cache
        .then(async (store) => {
          const saved = await store?.match(deckUrl);
          if (!saved || signal.aborted || client.getQueryData(queryKey)) return;
          const deck = await readDeck(saved);
          if (!signal.aborted)
            client.setQueryData(queryKey, (current) => (current ? undefined : deck));
        })
        .catch(() => {});
    }
    return fetchDeck(signal, retry, cache);
  },
  staleTime: "static",
  networkMode: "always",
  retry: 1,
});
