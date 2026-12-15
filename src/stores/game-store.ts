import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";
import { immer } from "zustand/middleware/immer";
import { DEFAULT_SETTINGS, DEFAULT_TEAMS } from "@/config/game";
import type { GameState } from "@/types/game";
import type { RoundStatus } from "@/types/round";

export const useGameStore = create<GameState>()(
  persist(
    immer(() => ({
      settings: DEFAULT_SETTINGS,
      teams: DEFAULT_TEAMS,
      currentTeamIndex: 0,
      roundNumber: 0,
      round: null,
      deckVersion: null,
      usedCardIds: [],
      remaining: [],
    })),
    {
      name: "taboo-game-storage",
      version: 7,
      storage: createJSONStorage(() => window.localStorage),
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
