import { castDraft } from "immer";
import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";
import { immer } from "zustand/middleware/immer";
import { DEFAULT_SETTINGS, DEFAULT_TEAMS } from "@/config/game";
import type { TabooCardTuple } from "@/data/taboo-cards";
import { fetchDeck } from "@/lib/deck";
import type { GameSettings, SettingsUpdate, Team } from "@/lib/schemas/game";
import { shuffle } from "@/utils/shuffle";

type GameState = {
  settings: GameSettings;
  teams: Team[];
  currentTeamIndex: number;

  gameStarted: boolean;
  roundNumber: number;
  skipsUsed: number;

  cards: readonly TabooCardTuple[];
  deckStatus: "loading" | "ready" | "failed";
  deckVersion: string | null;
  deck: number[];
  usedCardIds: number[];
  currentCardId: number | null;
  previousCardId: number | null;
  previewingPrevious: boolean;

  loadDeck: () => Promise<void>;
  applySettings: (update: SettingsUpdate) => void;
  startRound: () => void;
  endRound: () => void;
  togglePreviewPrevious: () => void;
  handleCorrect: () => void;
  handleSkip: () => void;
  resetGame: () => void;
};

export const useGameStore = create<GameState>()(
  persist(
    immer((set, get) => ({
      settings: DEFAULT_SETTINGS,
      teams: DEFAULT_TEAMS,
      currentTeamIndex: 0,

      gameStarted: false,
      roundNumber: 0,
      skipsUsed: 0,

      cards: [],
      deckStatus: "loading",
      deckVersion: null,
      deck: [],
      usedCardIds: [],
      currentCardId: null,
      previousCardId: null,
      previewingPrevious: false,

      loadDeck: async () => {
        if (get().gameStarted) return;
        set({ deckStatus: "loading" });
        const deck = await fetchDeck().catch(() => null);
        if (!deck) {
          set({ deckStatus: "failed" });
          return;
        }
        set((state) => {
          if (state.deckVersion !== deck.version) state.usedCardIds = [];
          state.deckVersion = deck.version;
          state.cards = castDraft(deck.cards);
          state.deckStatus = "ready";
          state.previousCardId = null;
          state.deck = [];
        });
      },

      applySettings: ({ settings, teams }) =>
        set((state) => {
          state.settings = settings;
          state.teams = teams;
          if (state.currentTeamIndex >= teams.length) state.currentTeamIndex = 0;
        }),

      startRound: () =>
        set((state) => {
          if (state.gameStarted || state.deckStatus !== "ready") return;
          advanceCard(state);
          state.gameStarted = true;
          state.roundNumber += 1;
          state.skipsUsed = 0;
          state.previewingPrevious = false;
        }),

      endRound: () =>
        set((state) => {
          if (state.teams.length === 0) return;
          state.currentTeamIndex = (state.currentTeamIndex + 1) % state.teams.length;
          state.gameStarted = false;
          state.previewingPrevious = false;
          state.skipsUsed = 0;
          state.currentCardId = null;
        }),

      togglePreviewPrevious: () =>
        set((state) => {
          if (state.previousCardId === null) return;
          state.previewingPrevious = !state.previewingPrevious;
        }),

      handleCorrect: () =>
        set((state) => {
          if (!state.gameStarted) return;
          const team = state.teams[state.currentTeamIndex];
          if (!team) return;
          team.score += state.settings.pointsPerCorrect;
          advanceCard(state);
        }),

      handleSkip: () =>
        set((state) => {
          if (!state.gameStarted) return;
          const team = state.teams[state.currentTeamIndex];
          if (!team) return;
          if (state.skipsUsed >= state.settings.freeSkips) {
            team.score -= state.settings.pointsPerSkip;
          }
          state.skipsUsed += 1;
          advanceCard(state);
        }),

      resetGame: () =>
        set((state) => {
          state.teams = DEFAULT_TEAMS.map((team) => ({ ...team }));
          state.currentTeamIndex = 0;
          state.roundNumber = 0;
          state.gameStarted = false;
          state.previewingPrevious = false;
          state.skipsUsed = 0;
          state.currentCardId = null;
          state.previousCardId = null;
          state.deck = [];
          state.usedCardIds = [];
        }),
    })),
    {
      name: "taboo-game-storage",
      version: 7,
      storage: createJSONStorage(() => window.localStorage),
      // The timer and shuffled draw pile belong only to the current page.
      partialize: ({
        settings,
        teams,
        currentTeamIndex,
        roundNumber,
        deckVersion,
        usedCardIds,
      }) => ({ settings, teams, currentTeamIndex, roundNumber, deckVersion, usedCardIds }),
      migrate: (persistedState) => {
        if (!persistedState || typeof persistedState !== "object") return {};
        const keys = new Set(["settings", "teams", "currentTeamIndex", "roundNumber"]);
        return Object.fromEntries(Object.entries(persistedState).filter(([key]) => keys.has(key)));
      },
    },
  ),
);

function advanceCard(state: GameState) {
  state.previousCardId = state.usedCardIds.at(-1) ?? null;
  if (state.deck.length === 0) {
    const used = new Set(state.usedCardIds);
    const fresh = Array.from(state.cards.keys()).filter((id) => !used.has(id));
    if (fresh.length) {
      state.deck = shuffle(fresh);
    } else {
      // Draw older cards first when recycling the deck.
      const cutoff = Math.floor(state.cards.length * 0.75);
      state.deck = [
        ...shuffle(state.usedCardIds.slice(cutoff)),
        ...shuffle(state.usedCardIds.slice(0, cutoff)),
      ];
      state.usedCardIds = [];
    }
  }
  const nextId = state.deck.pop();
  if (nextId === undefined) return;
  state.currentCardId = nextId;
  state.usedCardIds.push(nextId);
}
