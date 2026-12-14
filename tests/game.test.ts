import { QueryClient } from "@tanstack/react-query";
import { afterEach, beforeEach, describe, expect, it, vi } from "vite-plus/test";
import { DEFAULT_SETTINGS, DEFAULT_TEAMS } from "@/config/game";
import { cards } from "@/data/cards";
import { deckQuery } from "@/lib/queries/deck";
import { applySettings, resetGame, useGameStore } from "@/stores/game";
import { correct, endRound, skip, startRound, togglePrevious } from "@/stores/round";
import type { Deck } from "@/types/cards";

const deck: Deck = { version: "first", cards: cards.map(([word, traps]) => ({ word, traps })) };
const small = { version: "second", cards: deck.cards.slice(0, 2) };
const game = useGameStore.getState;

beforeEach(() => {
  useGameStore.setState(useGameStore.getInitialState());
});
afterEach(() => vi.restoreAllMocks());

describe("startRound", () => {
  it("draws a card and starts a fresh round", () => {
    startRound(deck);
    expect(game().round?.current).toBeTypeOf("number");
    expect(game().roundNumber).toBe(1);
    expect(game().round?.skips).toBe(0);
  });

  it("is idempotent when a round is already in progress", () => {
    startRound(deck);
    const first = game().round;
    startRound(deck);
    expect(game().round).toBe(first);
    expect(game().roundNumber).toBe(1);
  });
});

describe("correct", () => {
  it("rewards the active team and draws the next card", () => {
    startRound(deck);
    const first = game().round?.current;
    correct();
    expect(game().teams[0]?.score).toBe(DEFAULT_SETTINGS.pointsPerCorrect);
    expect(game().round?.current).not.toBe(first);
  });

  it("is a no-op when no round is active", () => {
    correct();
    expect(game().teams[0]?.score).toBe(0);
    expect(game().round).toBeNull();
  });

  it("uses the configured pointsPerCorrect", () => {
    useGameStore.setState({ settings: { ...DEFAULT_SETTINGS, pointsPerCorrect: 5 } });
    startRound(deck);
    correct();
    expect(game().teams[0]?.score).toBe(5);
  });
});

describe("skip", () => {
  it("deducts pointsPerSkip from the active team when no free skips remain", () => {
    startRound(deck);
    skip();
    expect(game().teams[0]?.score).toBe(-DEFAULT_SETTINGS.pointsPerSkip);
    expect(game().round?.skips).toBe(1);
  });

  it("burns free skips before charging the team", () => {
    useGameStore.setState({ settings: { ...DEFAULT_SETTINGS, freeSkips: 2, pointsPerSkip: 3 } });
    startRound(deck);
    skip();
    skip();
    expect(game().teams[0]?.score).toBe(0);
    expect(game().round?.skips).toBe(2);
    skip();
    expect(game().teams[0]?.score).toBe(-3);
    expect(game().round?.skips).toBe(3);
  });

  it("lets scores go negative", () => {
    useGameStore.setState({ settings: { ...DEFAULT_SETTINGS, pointsPerSkip: 2 } });
    startRound(deck);
    skip();
    skip();
    skip();
    expect(game().teams[0]?.score).toBe(-6);
  });

  it("is a no-op when no round is active", () => {
    skip();
    expect(game().teams[0]?.score).toBe(0);
    expect(game().round).toBeNull();
  });

  it("does not deduct when pointsPerSkip is 0", () => {
    useGameStore.setState({ settings: { ...DEFAULT_SETTINGS, pointsPerSkip: 0 } });
    startRound(deck);
    skip();
    skip();
    expect(game().teams[0]?.score).toBe(0);
  });
});

describe("endRound", () => {
  it("rotates the active team and clears round state", () => {
    startRound(deck);
    skip();
    endRound();
    expect(game().currentTeamIndex).toBe(1);
    expect(game().round).toBeNull();
  });

  it("wraps the team index back to 0 after the last team", () => {
    useGameStore.setState({ currentTeamIndex: 1 });
    startRound(deck);
    endRound();
    expect(game().currentTeamIndex).toBe(0);
  });
});

describe("togglePrevious", () => {
  it("toggles when at least two cards have been played", () => {
    startRound(deck);
    correct();
    expect(game().round?.previewing).toBe(false);
    togglePrevious();
    expect(game().round?.previewing).toBe(true);
    togglePrevious();
    expect(game().round?.previewing).toBe(false);
  });

  it("is a no-op when fewer than two cards have been seen", () => {
    startRound(deck);
    togglePrevious();
    expect(game().round?.previewing).toBe(false);
  });
});

it("resets scores, round and deck history while keeping settings", () => {
  const settings = { ...DEFAULT_SETTINGS, timerDuration: 90 };
  useGameStore.setState({ settings });
  startRound(deck);
  correct();
  resetGame();
  expect(game()).toEqual({ ...useGameStore.getInitialState(), settings });
});

describe("applySettings", () => {
  it("writes new settings and team list", () => {
    const teams = [
      { id: "a", name: "Alpha", score: 0 },
      { id: "b", name: "Bravo", score: 0 },
      { id: "c", name: "Charlie", score: 0 },
    ];
    applySettings({
      settings: { pointsPerCorrect: 3, pointsPerSkip: 2, freeSkips: 1, timerDuration: 90 },
      teams,
    });
    expect(game().settings.pointsPerCorrect).toBe(3);
    expect(game().teams).toEqual(teams);
  });

  it("snaps currentTeamIndex back to 0 if it falls off a shrunk roster", () => {
    useGameStore.setState({
      teams: [...DEFAULT_TEAMS, { id: "c", name: "C", score: 0 }],
      currentTeamIndex: 2,
    });
    applySettings({ settings: DEFAULT_SETTINGS, teams: DEFAULT_TEAMS });
    expect(game().currentTeamIndex).toBe(0);
  });
});

it("migrates scores and settings without restoring a stale round or unversioned card IDs", async () => {
  const teams = DEFAULT_TEAMS.map((team) => ({ ...team, score: 5 }));
  const settings = { ...DEFAULT_SETTINGS, timerDuration: 90 };
  localStorage.setItem(
    "taboo-game-storage",
    JSON.stringify({
      version: 6,
      state: {
        teams,
        settings,
        roundNumber: 3,
        currentTeamIndex: 1,
        gameStarted: true,
        currentCardId: 10,
        usedCardIds: [10],
        deck: [15],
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

describe("deck", () => {
  it("pins a round to one deck and drops stale IDs on a version change", () => {
    startRound(deck);
    correct();
    startRound(small);
    expect(game().round?.cards).toBe(deck.cards);
    endRound();
    startRound(small);
    expect(game().round?.previous).toBeNull();
    expect(game().teams[0]?.score).toBe(1);
    expect([0, 1]).toContain(game().round?.current);
    const saved = JSON.parse(localStorage.getItem("taboo-game-storage") ?? "{}");
    expect(saved.state.usedCardIds).toEqual([game().round?.current]);
    expect(saved.state).not.toHaveProperty("round");
    expect(saved.state).not.toHaveProperty("remaining");
  });

  it("retries a failed query and keeps seen cards for the same version", async () => {
    useGameStore.setState({ deckVersion: small.version, usedCardIds: [0] });
    vi.spyOn(globalThis, "fetch")
      .mockRejectedValueOnce(new Error("Offline"))
      .mockResolvedValueOnce(
        Response.json(cards.slice(0, 2), { headers: { ETag: small.version } }),
      );
    const client = new QueryClient();
    const loaded = await client.fetchQuery({ ...deckQuery, retryDelay: 0 });
    expect(loaded).toEqual(small);
    startRound(loaded);
    expect(game().round?.current).toBe(1);
    client.clear();
  });

  it("cycles a small deck without immediate repeats and keeps the last card available", () => {
    startRound(small);
    for (let i = 0; i < 8; i++) {
      const previous = game().round?.current;
      skip();
      expect(game().round?.current).not.toBe(previous);
      expect(game().round?.previous).toBe(previous);
      expect(game().usedCardIds.length).toBeLessThanOrEqual(2);
    }
  });

  it("never repeats a card the deck remembers as used", () => {
    startRound(deck);
    for (let i = 0; i < 100; i++) correct();
    expect(new Set(game().usedCardIds).size).toBe(101);
  });
});
