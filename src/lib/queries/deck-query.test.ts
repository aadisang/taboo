import { QueryClient } from "@tanstack/react-query";
import { afterEach, expect, it, vi } from "vite-plus/test";
import * as analytics from "@/lib/analytics/posthog";
import { deckQuery } from "./deck-query";

const rows = [
  ["CAT", ["MEOW", "KITTEN", "FELINE", "PURR", "PAW"]],
  ["DOG", ["BARK", "PUPPY", "CANINE", "WAG", "FETCH"]],
];

afterEach(() => {
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

it("keeps the last validated deck playable when a refresh fails", async () => {
  const client = new QueryClient();
  const headers = { ETag: 'W/"saved"' };
  const put = vi.fn();
  const match = async () => Response.json(rows, { headers });
  vi.stubGlobal("caches", { open: async () => ({ match, put }) });
  let versionAtRefresh;
  vi.stubGlobal("fetch", async () => {
    versionAtRefresh = client.getQueryData(deckQuery.queryKey)?.version;
    return Response.json([], { headers });
  });
  await expect(client.fetchQuery({ ...deckQuery, retry: false })).rejects.toThrow();
  expect(versionAtRefresh).toBe(headers.ETag);
  expect(client.getQueryData(deckQuery.queryKey)?.version).toBe(headers.ETag);
  expect(put).not.toHaveBeenCalled();
});

it("replaces a corrupt local deck with a validated response", async () => {
  const put = vi.fn().mockResolvedValue(undefined);
  const match = async () => Response.json([]);
  vi.stubGlobal("caches", { open: async () => ({ match, put }) });
  const headers = { ETag: 'W/"fresh"' };
  vi.stubGlobal("fetch", async () => Response.json(rows, { headers }));
  const deck = await new QueryClient().fetchQuery(deckQuery);
  expect(deck.version).toBe(headers.ETag);
  expect(put).toHaveBeenCalledWith("/cards.json", expect.any(Response));
});

it("retries a malformed deck without caching it as a successful load", async () => {
  const capture = vi.spyOn(analytics, "capture");
  const headers = { ETag: 'W/"v1"' };
  const fetch = vi
    .fn()
    .mockResolvedValueOnce(Response.json([rows[0], rows[0]], { headers }))
    .mockResolvedValueOnce(Response.json(rows, { headers }));
  vi.stubGlobal("fetch", fetch);
  const client = new QueryClient();
  const deck = await client.fetchQuery({ ...deckQuery, retryDelay: 0 });
  expect(fetch).toHaveBeenCalledTimes(2);
  expect(capture).toHaveBeenNthCalledWith(
    1,
    "deck_loaded",
    expect.objectContaining({ outcome: "failure", retry: false }),
  );
  expect(capture).toHaveBeenNthCalledWith(
    2,
    "deck_loaded",
    expect.objectContaining({ outcome: "success", retry: true }),
  );
  expect(deck.version).toBe(headers.ETag);
  expect(deck.cards.map((card) => card.word)).toEqual(["CAT", "DOG"]);
});

it("rejects a deck with missing or duplicate traps", async () => {
  const client = new QueryClient();
  const headers = { ETag: 'W/"v1"' };
  for (const traps of [
    ["A", "B"],
    ["A", "B", "C", "D", "D"],
  ]) {
    vi.stubGlobal("fetch", async () => Response.json([rows[0], ["DOG", traps]], { headers }));
    await expect(client.fetchQuery({ ...deckQuery, retry: false })).rejects.toThrow();
  }
});

it("rejects a deck without a version", async () => {
  vi.stubGlobal("fetch", async () => Response.json(rows));
  const client = new QueryClient();
  await expect(client.fetchQuery({ ...deckQuery, retry: false })).rejects.toThrow(
    "Could not load cards",
  );
});
