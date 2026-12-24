import { afterEach, expect, it, vi } from "vite-plus/test";
import { playCard, startRound, togglePause } from "@/lib/game/round-actions";
import { useGameStore } from "@/stores/game-store";
import { trackSettings } from "./game-events";
import { capture } from "./posthog";

vi.mock("./posthog", () => ({ analyticsEnabled: true, capture: vi.fn() }));

afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllGlobals();
  vi.clearAllMocks();
  useGameStore.setState(useGameStore.getInitialState(), true);
});

it("records changed settings without sending team names or identifiers", () => {
  const game = useGameStore.getState();
  const teams = game.teams.map((team) => ({ ...team, name: "Private", id: `secret-${team.id}` }));
  trackSettings(game, { settings: game.settings, teams });
  expect(capture).toHaveBeenCalledWith(
    "settings_saved",
    expect.objectContaining({
      changed: true,
      fields: "team_names",
    }),
  );
  expect(JSON.stringify(vi.mocked(capture).mock.calls)).not.toMatch(/Private|secret/);
});

it("excludes pauses from both card times and records the last card once on expiry", () => {
  vi.useFakeTimers();
  vi.stubGlobal("window", new EventTarget());
  const cards = ["CAT", "DOG"].map((word) => ({ word, traps: ["A", "B", "C", "D", "E"] as const }));
  startRound({ version: "test", cards }, "button");
  vi.advanceTimersByTime(1000);
  togglePause("button");
  vi.advanceTimersByTime(5000);
  togglePause("button");
  playCard("skip", "shortcut");
  vi.advanceTimersByTime(60000);
  window.dispatchEvent(new Event("pagehide"));

  const calls = vi.mocked(capture).mock.calls;
  expect(calls.filter(([event]) => event === "card_played").map(([, props]) => props)).toEqual([
    expect.objectContaining({
      outcome: "skip",
      elapsed_ms: 1000,
      instant_skip: true,
      skip_streak: 1,
    }),
    expect.objectContaining({ outcome: "timeout", elapsed_ms: 59000, input: "timer" }),
  ]);
  expect(capture).toHaveBeenCalledWith(
    "round_completed",
    expect.objectContaining({
      active_ms: 60000,
      paused_ms: 5000,
      skips: 1,
      score_delta: -1,
    }),
  );
  expect(calls.some(([event]) => event === "round_abandoned")).toBe(false);
});
