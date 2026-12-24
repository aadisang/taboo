import type { Feature } from "@/types/analytics";
import type { InputMethod, SettingsUpdate } from "@/types/game";
import { analyticsEnabled, capture } from "./posthog";

// Do not send team names or IDs to PostHog.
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
    ({ name }, index) => after.teams[index] && after.teams[index].name !== name,
  );
  if (renamed) changes.push("team_names");
  capture("settings_saved", { ...next, changed: changes.length > 0, fields: changes.join(",") });
}

export function trackFeature(feature: Feature, input: InputMethod, pauseMs?: number) {
  const timing = pauseMs === undefined ? {} : { pause_ms: pauseMs };
  capture("feature_used", { feature, input, ...timing });
}
