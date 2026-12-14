import type { z } from "zod";
import type { gameSettingsSchema, settingsFormSchema, teamSchema } from "@/lib/schemas/game";
import type { Card } from "./cards";

export type Team = z.infer<typeof teamSchema>;
export type GameSettings = z.infer<typeof gameSettingsSchema>;
export type SettingsFormValues = z.input<typeof settingsFormSchema>;
export type SettingsFormOutput = z.output<typeof settingsFormSchema>;
export type SettingsUpdate = { settings: GameSettings; teams: Team[] };
export type InputMethod = "button" | "shortcut";

export type Round = {
  current: number;
  previous: number | null;
  previewing: boolean;
  skips: number;
  cards: Card[];
};

export type GameState = {
  settings: GameSettings;
  teams: Team[];
  currentTeamIndex: number;
  roundNumber: number;
  round: Round | null;
  deckVersion: string | null;
  usedCardIds: number[];
  remaining: number[];
};
