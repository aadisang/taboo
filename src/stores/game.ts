import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";
import { immer } from "zustand/middleware/immer";
import { DEFAULT_SETTINGS, DEFAULT_TEAMS } from "@/config/game";
import { trackFeature } from "@/lib/analytics";
import { trackEnd, trackSettings } from "@/lib/game-analytics";
import type { GameState, SettingsUpdate } from "@/types/game";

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

export function applySettings({ settings, teams }: SettingsUpdate) {
  const before = useGameStore.getState();
  useGameStore.setState((state) => {
    state.settings = settings;
    state.teams = teams;
    if (state.currentTeamIndex >= teams.length) state.currentTeamIndex = 0;
  });
  trackSettings(before, { settings, teams });
}

export function resetGame() {
  const before = useGameStore.getState();
  useGameStore.setState(({ settings }) => ({ ...useGameStore.getInitialState(), settings }));
  trackEnd(before, "reset");
  trackFeature("reset", "button");
}
