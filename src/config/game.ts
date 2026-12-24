import type { Settings, Team } from "@/types/game";

export const saveKey = "taboo-game-storage";
export const bannerCookie = "taboo-dismissed-update";

export const defaultTeams: Team[] = [
  { id: "team-1", name: "Team 1", score: 0 },
  { id: "team-2", name: "Team 2", score: 0 },
];

export const defaultSettings: Settings = {
  pointsPerCorrect: 1,
  pointsPerSkip: 1,
  freeSkips: 0,
  timerDuration: 60,
};

export const settingFields = [
  { name: "timerDuration", label: "Round (sec)" },
  { name: "freeSkips", label: "Free skips" },
  { name: "pointsPerCorrect", label: "Correct" },
  { name: "pointsPerSkip", label: "Skip penalty" },
] as const;

export const settingLimits = {
  timerDuration: [10, 300],
  freeSkips: [0, 20],
  pointsPerCorrect: [1, 25],
  pointsPerSkip: [0, 25],
} as const;

export const minTeams = 2;
export const maxTeams = 8;
