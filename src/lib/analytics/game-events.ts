import type { GameFeature } from "@/types/analytics";
import type { InputMethod, SettingsUpdate } from "@/types/game";
import { analyticsEnabled, capture } from "./posthog";

// Only send the team count, never names or identifiers.
export function gameProperties({ teams, settings }: SettingsUpdate): Record<string, number> {
  return {
    teams: teams.length,
    duration_seconds: settings.timerDuration,
    free_skips: settings.freeSkips,
    points_per_correct: settings.pointsPerCorrect,
    points_per_skip: settings.pointsPerSkip,
  };
}

export function trackSettings(before: SettingsUpdate, after: SettingsUpdate) {
  if (!analyticsEnabled) return;
  const previous = gameProperties(before);
  const next = gameProperties(after);
  const changes = Object.keys(next).filter((key) => next[key] !== previous[key]);
  const renamed = before.teams.some(
    ({ name }, i) => after.teams[i] && after.teams[i].name !== name,
  );
  if (renamed) changes.push("team_names");
  capture("settings_saved", { ...next, changed: changes.length > 0, fields: changes.join(",") });
}

export function trackFeature(feature: GameFeature, input: InputMethod, pauseMs?: number) {
  const timing = pauseMs === undefined ? {} : { pause_ms: pauseMs };
  capture("feature_used", { feature, input, ...timing });
}
