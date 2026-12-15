import type { GameFeature } from "@/types/analytics";
import type { InputMethod, SettingsUpdate } from "@/types/game";
import { analyticsEnabled, capture } from "./posthog";

// Only send the team count, never names or identifiers.
export function gameProperties({ teams, settings }: SettingsUpdate) {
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
  const next: Record<string, number> = gameProperties(after);
  const changes = Object.entries(gameProperties(before))
    .filter(([key, value]) => next[key] !== value)
    .map(([key]) => key);
  if (
    before.teams.some((team, index) => after.teams[index] && team.name !== after.teams[index].name)
  ) {
    changes.push("team_names");
  }
  capture("settings_saved", { ...next, changed: changes.length > 0, fields: changes.join(",") });
}

export function trackFeature(feature: GameFeature, input: InputMethod, pauseMs?: number) {
  capture("feature_used", {
    feature,
    input,
    ...(pauseMs === undefined ? {} : { pause_ms: pauseMs }),
  });
}
