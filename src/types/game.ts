import type { z } from "zod";
import type { settingsSchema, settingsFormSchema, teamSchema } from "@/schema/game";
import type { Round } from "./round";

export type Team = z.infer<typeof teamSchema>;
export type Settings = z.infer<typeof settingsSchema>;
export type SettingsInput = z.input<typeof settingsFormSchema>;
export type SettingsOutput = z.output<typeof settingsFormSchema>;
export type SettingsUpdate = { settings: Settings; teams: Team[] };
export type InputMethod = "button" | "shortcut";

export type CardHistory = {
  usedCardIds: number[];
  drawPile: number[];
};

export type GameState = CardHistory & {
  settings: Settings;
  teams: Team[];
  currentTeamIndex: number;
  roundNumber: number;
  round: Round | null;
  deckVersion: string | null;
};
