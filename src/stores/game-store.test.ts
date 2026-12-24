import { expect, it } from "vite-plus/test";
import { drawCard } from "@/lib/game/draw-card";
import { useGameStore } from "./game-store";

const initial = useGameStore.getInitialState();
const { merge, migrate } = useGameStore.persist.getOptions();

it("recovers invalid teams and never hydrates a live round or a draw queue", () => {
  const restored = merge?.({ teams: [], currentTeamIndex: 9, round: {}, remaining: [42] }, initial);
  expect(restored).toEqual(initial);
});

it("preserves scores when settings are malformed", () => {
  const teams = initial.teams.map((team) => ({ ...team, score: 7 }));
  const restored = merge?.({ teams, settings: { timerDuration: -1 } }, initial);
  expect(restored).toEqual({ ...initial, teams });
});

it("keeps progress but drops incompatible history on migration", async () => {
  const old = { ...initial, roundNumber: 4, deckVersion: "old", usedCardIds: [0] };
  const migrated = await migrate?.(old, 6);
  expect(merge?.(migrated, initial)).toEqual({ ...initial, roundNumber: 4 });
});

it("draws the last unseen card even with duplicate and stale saved IDs", () => {
  const draw = drawCard({ usedCardIds: [0, 0, 8], remaining: [] }, 2);
  expect(draw).toEqual({ current: 1, previous: 0, remaining: [], usedCardIds: [0, 1] });
});

it("keeps the previous card available when recycling the deck", () => {
  const draw = drawCard({ usedCardIds: [0, 1], remaining: [] }, 2);
  expect(draw).toEqual({ current: 0, previous: 1, remaining: [1], usedCardIds: [0] });
});
