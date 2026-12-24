import { trackFeature, trackSettings } from "@/analytics/game";
import { trackRoundEnd } from "@/analytics/round";
import { stopCountdown } from "@/store/countdown";
import { useGame } from "@/store/game";
import type { SettingsUpdate } from "@/types/game";

export function applySettings(update: SettingsUpdate) {
  const before = useGame.getState();
  const active = before.teams[before.currentTeamIndex];
  const currentTeamIndex = Math.max(
    0,
    update.teams.findIndex((team) => team.id === active?.id),
  );
  useGame.setState({ ...update, currentTeamIndex });
  trackSettings(before, update);
}

export function resetGame() {
  const before = useGame.getState();
  stopCountdown();
  useGame.setState({ ...useGame.getInitialState(), settings: before.settings });
  trackRoundEnd(before, "reset");
  trackFeature("reset", "button");
}
