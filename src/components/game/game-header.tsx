import { GearIcon, QuestionIcon } from "@phosphor-icons/react";
import { Button } from "@/components/ui/button";
import { useSecondsLeft } from "@/stores/countdown-store";
import { useGameStore } from "@/stores/game-store";
import type { GameHeaderProps } from "@/types/game-ui";
import { formatGameTime } from "@/utils/format-game-time";

export function GameHeader({ onOpenSettings, onOpenHelp }: GameHeaderProps) {
  const seconds = useSecondsLeft();
  const time = seconds === null ? null : formatGameTime(seconds);
  const label = useGameStore((s) => (s.roundNumber ? s.teams[s.currentTeamIndex]?.name : "Taboo"));

  return (
    <header className="mb-10 flex flex-wrap items-center justify-between gap-3 lg:mb-8">
      <h1 className="min-w-0 max-w-full flex-1 basis-32 wrap-anywhere text-base font-semibold tracking-tight">
        <bdi>{label}</bdi>
      </h1>
      <div className="flex max-w-full flex-wrap items-center gap-1">
        {time !== null ? (
          <span
            role="timer"
            aria-label={`Time remaining ${time}`}
            className="me-3 tabular text-sm text-foreground"
          >
            {time}
          </span>
        ) : null}
        <Button
          variant="ghost"
          size="icon"
          className="size-11 sm:size-11"
          onClick={onOpenHelp}
          id="help-trigger"
          aria-label="How to play"
        >
          <QuestionIcon className="size-4" weight="regular" />
        </Button>
        <Button
          variant="ghost"
          size="icon"
          className="size-11 sm:size-11"
          onClick={onOpenSettings}
          aria-label="Open settings"
        >
          <GearIcon className="size-4" weight="regular" />
        </Button>
      </div>
      <span role="status" className="sr-only">
        {seconds === 10 ? "10 seconds remaining" : ""}
      </span>
    </header>
  );
}
