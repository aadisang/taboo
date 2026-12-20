import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";
import { DEFAULT_SETTINGS, DEFAULT_TEAMS, gameStorageKey } from "@/config/game";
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
      migrate: (saved) => {
        if (!saved || typeof saved !== "object") return {};
        const keys = new Set(["settings", "teams", "currentTeamIndex", "roundNumber"]);
        return Object.fromEntries(Object.entries(saved).filter(([key]) => keys.has(key)));
      },
    },
  ),
);

export function selectRoundStatus({ round }: GameState): RoundStatus {
  if (!round) return "idle";
  return round.timer.pausedAt === null ? "playing" : "paused";
}
