import * as z from "zod/mini";
import { defaultSettings, defaultTeams, maxTeams, minTeams, settingLimits } from "@/config/game";

function setting([min, max]: readonly [number, number]) {
  return z.coerce.number().check(z.int(), z.gte(min), z.lte(max));
}

export const settingsSchema = z.object({
  pointsPerCorrect: setting(settingLimits.pointsPerCorrect),
  pointsPerSkip: setting(settingLimits.pointsPerSkip),
  freeSkips: setting(settingLimits.freeSkips),
  timerDuration: setting(settingLimits.timerDuration),
});

export const teamSchema = z.object({
  id: z.string().check(z.minLength(1)),
  name: z.string().check(z.trim(), z.minLength(1, "Team name is required"), z.maxLength(24)),
  score: z.int(),
});

const teams = z.array(teamSchema).check(z.minLength(minTeams), z.maxLength(maxTeams));
export const settingsFormSchema = z.extend(settingsSchema, { teams });

const count = z.int().check(z.nonnegative());
export const progressSchema = z.object({
  settings: z.catch(settingsSchema, defaultSettings),
  teams: z.catch(
    teams.check(z.refine((list) => new Set(list.map((team) => team.id)).size === list.length)),
    defaultTeams,
  ),
  currentTeamIndex: z.catch(count, 0),
  roundNumber: z.catch(count, 0),
});

export const savedGameSchema = z.extend(progressSchema, {
  deckVersion: z.catch(z.nullable(z.string()), null),
  usedCardIds: z.catch(z.array(count), []),
});
