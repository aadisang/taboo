"use client";

import { GearIcon, QuestionIcon } from "@phosphor-icons/react";
import { Button } from "@/components/ui/button";
import { formatGameTime } from "@/utils/time";
import { useGameStore } from "@/stores/game";

type GameHeaderProps = {
  timeRemaining: number | null;
  onOpenSettings: () => void;
  onOpenHelp: () => void;
};

export function GameHeader({ timeRemaining, onOpenSettings, onOpenHelp }: GameHeaderProps) {
  const label = useGameStore((s) => (s.roundNumber ? s.teams[s.currentTeamIndex]?.name : "Taboo"));

  return (
    <header className="mb-10 flex flex-wrap items-center justify-between gap-3 lg:mb-8">
      <h1 className="min-w-0 max-w-full flex-1 basis-32 wrap-anywhere text-base font-semibold tracking-tight">
        <bdi>{label}</bdi>
      </h1>
      <div className="flex max-w-full flex-wrap items-center gap-1">
        {timeRemaining !== null ? (
          <span
            role="timer"
            aria-label={`Time remaining ${formatGameTime(timeRemaining)}`}
            className="me-3 tabular text-sm text-foreground"
          >
            {formatGameTime(timeRemaining)}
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
        {timeRemaining === 10 ? "10 seconds remaining" : ""}
      </span>
    </header>
  );
}
