import { trackFeature, trackSettings } from "@/lib/analytics/game-events";
import { trackRoundEnd } from "@/lib/analytics/round-events";
import { stopCountdown } from "@/stores/countdown-store";
import { useGameStore } from "@/stores/game-store";
import type { SettingsUpdate } from "@/types/game";

export function applySettings(update: SettingsUpdate) {
  const before = useGameStore.getState();
  const active = before.teams[before.currentTeamIndex];
  const currentTeamIndex = Math.max(
    0,
    update.teams.findIndex((team) => team.id === active?.id),
  );
  useGameStore.setState({ ...update, currentTeamIndex });
  trackSettings(before, update);
}

export function resetGame() {
  const before = useGameStore.getState();
  stopCountdown();
  useGameStore.setState({ ...useGameStore.getInitialState(), settings: before.settings });
  trackRoundEnd(before, "reset");
  trackFeature("reset", "button");
}
