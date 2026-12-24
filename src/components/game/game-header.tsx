import { CircleHelp, Pause, Play, Settings2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Spinner } from "@/components/ui/spinner";
import { Toolbar, ToolbarButton } from "@/components/ui/toolbar";
import { togglePause } from "@/lib/game/round-actions";
import { useSecondsLeft } from "@/stores/countdown-store";
import { useGameStore } from "@/stores/game-store";
import type { GameHeaderProps } from "@/types/game-ui";
import { formatGameTime } from "@/utils/format-game-time";

export function GameHeader({
  onOpenSettings,
  onWarmSettings,
  settingsLoading,
  helpOpen,
}: GameHeaderProps) {
  const seconds = useSecondsLeft();
  const time = seconds === null ? null : formatGameTime(seconds);
  const team = useGameStore((s) => (s.roundNumber ? s.teams[s.currentTeamIndex]?.name : null));
  const paused = useGameStore((s) => s.round?.timer.pausedAt != null);

  return (
    <header className="sticky top-0 z-10 mb-4 flex h-12 items-center justify-between gap-2 bg-background sm:mb-8">
      <h1
        className="ph-no-capture line-clamp-2 min-w-0 flex-1 wrap-anywhere text-base leading-5 font-semibold tracking-tight"
        title={team ?? undefined}
      >
        <bdi>{team ?? "Taboo"}</bdi>
      </h1>
      {time !== null && (
        <span
          role="timer"
          aria-label={`Time remaining ${time}`}
          className="tabular mr-1 text-base font-medium"
        >
          {time}
        </span>
      )}
      <Toolbar
        aria-label="Game controls"
        className="shrink-0 items-center gap-1 border-0 bg-transparent p-0 pointer-coarse:gap-3"
      >
        {time !== null && (
          <ToolbarButton
            render={<Button variant="ghost" size="icon" />}
            aria-label={paused ? "Resume timer" : "Pause round"}
            onClick={() => togglePause("button")}
          >
            {paused ? <Play /> : <Pause />}
          </ToolbarButton>
        )}
        {team && (
          <ToolbarButton
            render={<Button variant="ghost" size="icon" />}
            popoverTarget="game-help"
            aria-expanded={helpOpen}
            aria-label="How to play"
            aria-keyshortcuts="Shift+/"
          >
            <CircleHelp />
          </ToolbarButton>
        )}
        <ToolbarButton
          render={<Button variant="ghost" size="icon" />}
          id="settings-trigger"
          aria-busy={settingsLoading}
          onClick={onOpenSettings}
          onPointerEnter={onWarmSettings}
          onFocus={onWarmSettings}
          onPointerDown={onWarmSettings}
          aria-label="Open settings"
        >
          {settingsLoading ? <Spinner /> : <Settings2 />}
        </ToolbarButton>
      </Toolbar>
      <span role="status" className="ph-no-capture sr-only">
        {seconds === 10
          ? "10 seconds remaining"
          : time === null && team
            ? `Next turn: ${team}`
            : ""}
      </span>
    </header>
  );
}
