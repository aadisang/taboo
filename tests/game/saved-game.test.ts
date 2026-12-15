import { QueryClient } from "@tanstack/react-query";
import { afterEach, beforeEach, expect, it, vi } from "vite-plus/test";
import { DEFAULT_SETTINGS, DEFAULT_TEAMS } from "@/config/game";
import { cards } from "@/data/cards";
import { resetGame } from "@/lib/game/game-actions";
import { playCard, startRound } from "@/lib/game/round-actions";
import { deckQuery } from "@/lib/queries/deck-query";
import { useGameStore } from "@/stores/game-store";

const game = useGameStore.getState;
const deck = { version: "v1", cards: cards.slice(0, 4).map(([word, traps]) => ({ word, traps })) };
const storageKey = "taboo-game-storage";

beforeEach(() => useGameStore.setState(useGameStore.getInitialState()));
afterEach(() => {
  resetGame();
  vi.useRealTimers();
  vi.restoreAllMocks();
});

it("migrates scores and rules without restoring obsolete card IDs or an interrupted round", async () => {
  const teams = DEFAULT_TEAMS.map((team) => ({ ...team, score: 5 }));
  const settings = { ...DEFAULT_SETTINGS, timerDuration: 90 };
  localStorage.setItem(
    storageKey,
    JSON.stringify({
      version: 6,
      state: {
        teams,
        settings,
        roundNumber: 3,
        currentTeamIndex: 1,
        usedCardIds: [10],
        round: { current: 10 },
      },
    }),
  );
  await useGameStore.persist.rehydrate();
  expect(game()).toEqual({
    ...useGameStore.getInitialState(),
    teams,
    settings,
    roundNumber: 3,
    currentTeamIndex: 1,
  });
});

it("keeps seen cards after a retry and recycles a spent deck without an immediate repeat", async () => {
  useGameStore.setState({ deckVersion: deck.version, usedCardIds: [0] });
  vi.spyOn(globalThis, "fetch")
    .mockRejectedValueOnce(new Error("Offline"))
    .mockResolvedValueOnce(Response.json(cards.slice(0, 2), { headers: { ETag: deck.version } }));
  const client = new QueryClient();
  startRound(await client.fetchQuery({ ...deckQuery, retryDelay: 0 }));
  client.clear();
  expect(game().round?.current).toBe(1);
  playCard("correct", "button");
  expect(game().round).toMatchObject({ previous: 1, current: 0 });
});

it("pins the deck until the next round and only persists IDs for the new release", () => {
  vi.useFakeTimers();
  const next = { version: "v2", cards: deck.cards.slice(0, 2) };
  startRound(deck);
  playCard("correct", "button");
  startRound(next);
  expect(game().round?.cards).toBe(deck.cards);
  vi.advanceTimersByTime(DEFAULT_SETTINGS.timerDuration * 1000);
  startRound(next);
  expect(game().round?.previous).toBeNull();
  expect(game().teams[0]?.score).toBe(1);
  const saved = JSON.parse(localStorage.getItem(storageKey) ?? "{}");
  expect(saved.state.usedCardIds).toEqual([game().round?.current]);
  expect(saved.state).not.toHaveProperty("round");
  expect(saved.state).not.toHaveProperty("remaining");
});
