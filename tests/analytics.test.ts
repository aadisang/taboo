import { QueryClient } from "@tanstack/react-query";
import { afterEach, expect, it, vi } from "vite-plus/test";
import { DEFAULT_SETTINGS, DEFAULT_TEAMS } from "@/config/game";
import { cards } from "@/data/cards";
import { capture } from "@/lib/analytics";
import { trackPause } from "@/lib/game-analytics";
import { deckQuery } from "@/lib/queries/deck";
import { applySettings, resetGame, useGameStore } from "@/stores/game";
import { correct, endRound, skip, startRound } from "@/stores/round";

vi.mock("@/lib/analytics", () => ({
  analyticsEnabled: true,
  capture: vi.fn(),
  trackFeature: vi.fn(),
}));

const deck = {
  version: "test",
  cards: cards.slice(0, 4).map(([word, traps]) => ({ word, traps })),
};

afterEach(() => {
  useGameStore.setState(useGameStore.getInitialState());
  vi.restoreAllMocks();
  vi.clearAllMocks();
});

it("measures the card played, excluding pauses, and counts free skips without penalizing them", () => {
  const now = vi.spyOn(performance, "now").mockReturnValue(100);
  applySettings({
    settings: { ...DEFAULT_SETTINGS, freeSkips: 1, pointsPerCorrect: 3 },
    teams: DEFAULT_TEAMS.map((team) => ({ ...team, name: "Private name" })),
  });
  useGameStore.setState({ deckVersion: deck.version, remaining: [3, 2, 1, 0] });
  startRound(deck);
  now.mockReturnValue(1100);
  trackPause(true, "button");
  now.mockReturnValue(6100);
  trackPause(false, "shortcut");
  now.mockReturnValue(6600);
  skip("shortcut");
  skip();
  correct();
  now.mockReturnValue(65100);
  endRound();
  endRound();

  const calls = vi.mocked(capture).mock.calls;
  expect(JSON.stringify(calls)).not.toContain("Private name");
  expect(calls.filter(([event]) => event === "card_played").map(([, data]) => data)).toMatchObject([
    { word: "CAT", outcome: "skip", input: "shortcut", instant_skip: true, elapsed_ms: 1500 },
    { word: "DOG", outcome: "skip", skip_streak: 2 },
    { word: "ELEPHANT", outcome: "correct", skip_streak: 0 },
    { word: "LION", outcome: "timeout", elapsed_ms: 58500 },
  ]);
  expect(calls.filter(([event]) => event === "round_completed")).toMatchObject([
    [
      "round_completed",
      { active_ms: 60000, paused_ms: 5000, correct: 1, skips: 2, score_delta: 2 },
    ],
  ]);
});

it("records a reset during a round as abandonment without timing out the card", () => {
  startRound(deck);
  resetGame();
  endRound();
  expect(capture).toHaveBeenCalledWith(
    "round_abandoned",
    expect.objectContaining({ reason: "reset" }),
  );
  expect(vi.mocked(capture).mock.calls.map(([event]) => event)).not.toContain("card_played");
});

it("distinguishes a failed deck fetch from a successful fallback on retry", async () => {
  vi.spyOn(globalThis, "fetch")
    .mockRejectedValueOnce(new Error("Offline"))
    .mockResolvedValueOnce(
      Response.json(cards.slice(0, 2), { headers: { ETag: "v1", "X-Deck-Source": "fallback" } }),
    );
  const client = new QueryClient();
  await client.fetchQuery({ ...deckQuery, retryDelay: 0 });
  client.clear();
  expect(vi.mocked(capture).mock.calls).toMatchObject([
    ["deck_loaded", { outcome: "failure", retry: false }],
    ["deck_loaded", { outcome: "success", retry: true, source: "fallback", version: "v1" }],
  ]);
});
