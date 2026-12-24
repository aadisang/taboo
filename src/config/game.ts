import type { GameSettings, Team } from "@/types/game";

export const gameStorageKey = "taboo-game-storage";

export const DEFAULT_TEAMS: Team[] = [
  { id: "team-1", name: "Team 1", score: 0 },
  { id: "team-2", name: "Team 2", score: 0 },
];

export const DEFAULT_SETTINGS: GameSettings = {
  pointsPerCorrect: 1,
  pointsPerSkip: 1,
  freeSkips: 0,
  timerDuration: 60,
};

export const SETTINGS_FIELDS = [
  { name: "timerDuration", label: "Round (sec)" },
  { name: "freeSkips", label: "Free skips" },
  { name: "pointsPerCorrect", label: "Correct" },
  { name: "pointsPerSkip", label: "Skip penalty" },
] as const;

export const SETTINGS_LIMITS = {
  timerDuration: [10, 300],
  freeSkips: [0, 20],
  pointsPerCorrect: [1, 25],
  pointsPerSkip: [0, 25],
} as const;

export const MIN_TEAMS = 2;
export const MAX_TEAMS = 8;
