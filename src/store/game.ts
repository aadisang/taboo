import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";
import { immer } from "zustand/middleware/immer";
import { defaultSettings, defaultTeams, saveKey } from "@/config/game";
import { progressSchema, savedGameSchema } from "@/schema/game";
import type { GameState } from "@/types/game";
import type { RoundStatus } from "@/types/round";

export const useSaveFailed = create<boolean>(() => false);

export const useGame = create<GameState>()(
  persist(
    immer((): GameState => ({
      settings: defaultSettings,
      teams: defaultTeams,
      currentTeamIndex: 0,
      roundNumber: 0,
      round: null,
      deckVersion: null,
      usedCardIds: [],
      drawPile: [],
    })),
    {
      name: saveKey,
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
      partialize: ({ round: _round, drawPile: _drawPile, ...game }) => game,

      // Older saves use different card IDs. Keep the scores and settings.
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

export function getRoundStatus({ round }: GameState): RoundStatus {
  if (!round) return "idle";
  return round.timer.pausedAt === null ? "playing" : "paused";
}
