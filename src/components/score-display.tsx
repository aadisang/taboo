"use client";

import { cn } from "@/utils/cn";
import { useShallow } from "zustand/react/shallow";
import { useGameStore } from "@/stores/game";

export function ScoreDisplay() {
  const { teams, currentTeamIndex } = useGameStore(
    useShallow(({ teams, currentTeamIndex }) => ({ teams, currentTeamIndex })),
  );
  return (
    <section aria-label="Scoreboard">
      <ul className="flex flex-wrap items-end justify-center gap-x-10 gap-y-6 sm:gap-x-14">
        {teams.map((team, index) => {
          const isActive = index === currentTeamIndex;
          return (
            <li key={team.id} className="min-w-0 max-w-full wrap-anywhere text-center">
              <p
                className={cn(
                  "section-label",
                  isActive ? "text-foreground" : "text-muted-foreground",
                )}
              >
                <bdi>{team.name}</bdi>
                {isActive ? <span className="sr-only">Current team</span> : null}
              </p>
              <p
                className={cn(
                  "mt-1 text-5xl font-bold tabular tracking-tight sm:text-6xl",
                  isActive ? "text-foreground" : "text-muted-foreground",
                )}
              >
                {team.score}
              </p>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
