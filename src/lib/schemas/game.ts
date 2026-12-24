import * as z from "zod/mini";
import {
  DEFAULT_SETTINGS,
  DEFAULT_TEAMS,
  MAX_TEAMS,
  MIN_TEAMS,
  SETTINGS_LIMITS,
} from "@/config/game";

function setting([min, max]: readonly [number, number]) {
  return z.coerce.number().check(z.int(), z.gte(min), z.lte(max));
}

export const gameSettingsSchema = z.object({
  pointsPerCorrect: setting(SETTINGS_LIMITS.pointsPerCorrect),
  pointsPerSkip: setting(SETTINGS_LIMITS.pointsPerSkip),
  freeSkips: setting(SETTINGS_LIMITS.freeSkips),
  timerDuration: setting(SETTINGS_LIMITS.timerDuration),
});

export const teamSchema = z.object({
  id: z.string().check(z.minLength(1)),
  name: z.string().check(z.trim(), z.minLength(1, "Team name is required"), z.maxLength(24)),
  score: z.int(),
});

const teams = z.array(teamSchema).check(z.minLength(MIN_TEAMS), z.maxLength(MAX_TEAMS));
export const settingsFormSchema = z.extend(gameSettingsSchema, { teams });

// Recover independent fields so a corrupt setting cannot erase a team's score.
const count = z.int().check(z.nonnegative());
export const progressSchema = z.object({
  settings: z.catch(gameSettingsSchema, DEFAULT_SETTINGS),
  teams: z.catch(
    teams.check(z.refine((list) => new Set(list.map((team) => team.id)).size === list.length)),
    DEFAULT_TEAMS,
  ),
  currentTeamIndex: z.catch(count, 0),
  roundNumber: z.catch(count, 0),
});

export const savedGameSchema = z.extend(progressSchema, {
  deckVersion: z.catch(z.nullable(z.string()), null),
  usedCardIds: z.catch(z.array(count), []),
});
