import { z } from "zod";
import { MAX_TEAMS, MIN_TEAMS } from "@/config/game";

export const gameSettingsSchema = z.object({
  pointsPerCorrect: z.coerce.number().int().min(1).max(25),
  pointsPerSkip: z.coerce.number().int().min(0).max(25),
  freeSkips: z.coerce.number().int().min(0).max(20),
  timerDuration: z.coerce.number().int().min(10).max(300),
});

export const teamSchema = z.object({
  id: z.string().min(1),
  name: z.string().trim().min(1, "Team name is required").max(24),
  score: z.coerce.number().int().min(-999).max(999),
});

export const settingsFormSchema = gameSettingsSchema.extend({
  teams: z.array(teamSchema).min(MIN_TEAMS).max(MAX_TEAMS),
});
