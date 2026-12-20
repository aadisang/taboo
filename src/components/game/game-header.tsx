import { GearIcon, PauseIcon, QuestionIcon } from "@phosphor-icons/react";
import { Button } from "@/components/ui/button";
import { togglePause } from "@/lib/game/round-actions";
import { useSecondsLeft } from "@/stores/countdown-store";
import { useGameStore } from "@/stores/game-store";
import type { GameHeaderProps } from "@/types/game-ui";
import { formatGameTime } from "@/utils/format-game-time";

export function GameHeader({ onOpenSettings, onOpenHelp }: GameHeaderProps) {
  const seconds = useSecondsLeft();
  const time = seconds === null ? null : formatGameTime(seconds);
  const team = useGameStore((s) => (s.roundNumber ? s.teams[s.currentTeamIndex]?.name : null));
  const paused = useGameStore((s) => s.round?.timer.pausedAt != null);

  return (
    <header className="sticky top-0 z-10 mb-4 flex items-center justify-between gap-2 bg-background sm:mb-8">
      <h1
        className="line-clamp-2 min-w-0 flex-1 wrap-anywhere text-base leading-5 font-semibold tracking-tight"
        title={team ?? undefined}
      >
        <bdi>{team ?? "Taboo"}</bdi>
      </h1>
      <div className="flex max-w-full shrink-0 flex-wrap items-center gap-1">
        {time !== null ? (
          <>
            <span role="timer" aria-label={`Time remaining ${time}`} className="tabular text-sm">
              {time}
            </span>
            <Button
              variant="ghost"
              size="icon-lg"
              aria-label="Pause round"
              className={paused ? "invisible" : undefined}
              onClick={() => togglePause("button")}
            >
              <PauseIcon className="size-4" aria-hidden />
            </Button>
          </>
        ) : null}
        <Button
          variant="ghost"
          size="icon-lg"
          onClick={onOpenHelp}
          id="help-trigger"
          aria-label="How to play"
        >
          <QuestionIcon className="size-4" weight="regular" />
        </Button>
        <Button variant="ghost" size="icon-lg" onClick={onOpenSettings} aria-label="Open settings">
          <GearIcon className="size-4" weight="regular" />
        </Button>
      </div>
      <span role="status" className="sr-only">
        {seconds === 10
          ? "10 seconds remaining"
          : time === null && team
            ? `Next turn: ${team}`
            : ""}
      </span>
    </header>
  );
}
