import { queryOptions } from "@tanstack/react-query";
import { fetchDeck } from "@/lib/api/fetch-deck";
import { deckKeys } from "./keys";

export const deckQuery = queryOptions({
  queryKey: deckKeys.current(),
  queryFn: ({ signal, client, queryKey }) => {
    const state = client.getQueryState(queryKey);
    return fetchDeck(signal, Boolean(state?.fetchFailureCount || state?.errorUpdateCount));
  },
  staleTime: "static",
  // Try the browser cache even when offline, then surface a retry instead of waiting indefinitely.
  networkMode: "always",
  retry: 1,
});
