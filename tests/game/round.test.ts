import { afterEach, beforeEach, expect, it, vi } from "vite-plus/test";
import { DEFAULT_SETTINGS, DEFAULT_TEAMS } from "@/config/game";
import { cards } from "@/data/cards";
import { capture } from "@/lib/analytics/posthog";
import { applySettings, resetGame } from "@/lib/game/game-actions";
import { playCard, startRound, togglePause, togglePrevious } from "@/lib/game/round-actions";
import { useSecondsLeft } from "@/stores/countdown-store";
import { useGameStore } from "@/stores/game-store";

vi.mock("@/lib/analytics/posthog", () => ({ analyticsEnabled: true, capture: vi.fn() }));

const deck = {
  version: "test",
  cards: cards.slice(0, 4).map(([word, traps]) => ({ word, traps })),
};
const game = useGameStore.getState;

beforeEach(() => {
  vi.useFakeTimers();
  useGameStore.setState(useGameStore.getInitialState());
});

afterEach(() => {
  resetGame();
  vi.useRealTimers();
  vi.clearAllMocks();
});

it("scores a round, excludes pauses from card timing and passes play to the next team", () => {
  applySettings({
    settings: { ...DEFAULT_SETTINGS, freeSkips: 1, pointsPerCorrect: 3 },
    teams: DEFAULT_TEAMS.map((team) => ({ ...team, name: "Private name" })),
  });
  startRound(deck);
  vi.advanceTimersByTime(1500);
  playCard("skip", "shortcut");
  expect(game().teams[0]?.score).toBe(0);
  togglePause("shortcut");
  togglePrevious();
  playCard("correct", "button");
  vi.advanceTimersByTime(90_000);
  expect(game().round?.previewing).toBe(true);
  togglePause("button");
  playCard("skip", "button");
  expect(game().teams[0]?.score).toBe(-1);
  playCard("correct", "shortcut");
  vi.advanceTimersByTime(58_499);
  expect(useSecondsLeft.getState()).toBe(1);
  vi.advanceTimersByTime(1);
  expect(game().currentTeamIndex).toBe(1);
  expect(game().teams[0]?.score).toBe(2);
  expect(game().round).toBeNull();

  const calls = vi.mocked(capture).mock.calls;
  expect(JSON.stringify(calls)).not.toContain("Private name");
  expect(calls.filter(([event]) => event === "card_played").map(([, data]) => data)).toMatchObject([
    { outcome: "skip", elapsed_ms: 1500, instant_skip: true },
    { outcome: "skip", elapsed_ms: 0, skip_streak: 2 },
    { outcome: "correct", skip_streak: 0 },
    { outcome: "timeout", elapsed_ms: 58_500 },
  ]);
  expect(calls.at(-1)).toMatchObject([
    "round_completed",
    { active_ms: 60_000, paused_ms: 90_000, score_delta: 2, correct: 1, skips: 2 },
  ]);
});

it("rejects a late answer when the browser has delayed the expiry callback", () => {
  startRound(deck);
  vi.setSystemTime(Date.now() + 61_000);
  playCard("correct", "button");
  vi.advanceTimersByTime(1000);
  expect(game().teams[0]?.score).toBe(0);
  expect(game().currentTeamIndex).toBe(1);
  expect(useSecondsLeft.getState()).toBeNull();
});

it("cancels the old deadline on reset without disturbing the next round", () => {
  startRound(deck);
  vi.advanceTimersByTime(59_000);
  resetGame();
  expect(capture).toHaveBeenCalledWith(
    "round_abandoned",
    expect.objectContaining({ reason: "reset" }),
  );
  startRound(deck);
  vi.advanceTimersByTime(1000);
  expect(useSecondsLeft.getState()).toBe(59);
  expect(game().currentTeamIndex).toBe(0);
});

it("counts a paused round as abandoned on exit but not when cached for back navigation", () => {
  startRound(deck);
  vi.advanceTimersByTime(4000);
  togglePause("shortcut");
  window.dispatchEvent(new PageTransitionEvent("pagehide", { persisted: true }));
  vi.advanceTimersByTime(2000);
  window.dispatchEvent(new PageTransitionEvent("pagehide"));
  const exits = vi.mocked(capture).mock.calls.filter(([event]) => event === "round_abandoned");
  expect(exits).toMatchObject([
    ["round_abandoned", { reason: "page_exit", active_ms: 4000, paused_ms: 2000 }],
  ]);
});
