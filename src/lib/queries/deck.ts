import { queryOptions } from "@tanstack/react-query";
import { fetchDeck } from "@/lib/api/deck";
import { deckKeys } from "./keys";

export const deckQuery = queryOptions({
  queryKey: deckKeys.current(),
  queryFn: ({ signal }) => fetchDeck(signal),
  staleTime: "static",
  retry: 1,
});
