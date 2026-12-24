import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";
import { DEFAULT_SETTINGS, DEFAULT_TEAMS, gameStorageKey } from "@/config/game";
import { progressSchema, savedGameSchema } from "@/lib/schemas/game";
import type { GameState } from "@/types/game";
import type { RoundStatus } from "@/types/round";

// Saving is best effort. A rejected write must never interrupt the countdown or scoring.
export const useSaveFailed = create<boolean>(() => false);

export const useGameStore = create<GameState>()(
  persist(
    (): GameState => ({
      settings: DEFAULT_SETTINGS,
      teams: DEFAULT_TEAMS,
      currentTeamIndex: 0,
      roundNumber: 0,
      round: null,
      deckVersion: null,
      usedCardIds: [],
      remaining: [],
    }),
    {
      name: gameStorageKey,
      version: 7,
      storage: createJSONStorage(() => ({
        getItem: (key) => (typeof window === "undefined" ? null : window.localStorage.getItem(key)),
        setItem(key, value) {
          try {
            window.localStorage.setItem(key, value);
            useSaveFailed.setState(false);
          } catch {
            useSaveFailed.setState(true);
          }
        },
        removeItem: (key) => window.localStorage.removeItem(key),
      })),
      partialize: ({ round: _round, remaining: _remaining, ...game }) => game,
      // Old saves predate the current deck history format.
      migrate: (saved) => progressSchema.safeParse(saved).data ?? {},
      merge: (saved, initial) => {
        const result = savedGameSchema.safeParse(saved);
        if (!result.success) return initial;
        const game = result.data;
        if (game.currentTeamIndex >= game.teams.length) game.currentTeamIndex = 0;
        return { ...initial, ...game };
      },
    },
  ),
);

export function selectRoundStatus({ round }: GameState): RoundStatus {
  if (!round) return "idle";
  return round.timer.pausedAt === null ? "playing" : "paused";
}
