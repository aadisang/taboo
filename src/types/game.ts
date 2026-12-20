import type { z } from "zod";
import type { gameSettingsSchema, settingsFormSchema, teamSchema } from "@/lib/schemas/game";
import type { Round } from "./round";

export type Team = z.infer<typeof teamSchema>;
export type GameSettings = z.infer<typeof gameSettingsSchema>;
export type SettingsFormValues = z.input<typeof settingsFormSchema>;
export type SettingsFormOutput = z.output<typeof settingsFormSchema>;
export type SettingsUpdate = { settings: GameSettings; teams: Team[] };
export type InputMethod = "button" | "shortcut";

export type CardHistory = {
  usedCardIds: number[];
  remaining: number[];
};

export type GameState = CardHistory & {
  settings: GameSettings;
  teams: Team[];
  currentTeamIndex: number;
  roundNumber: number;
  round: Round | null;
  deckVersion: string | null;
};
