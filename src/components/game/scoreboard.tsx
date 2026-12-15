import { useGameStore } from "@/stores/game-store";
import { cn } from "@/utils/cn";

export function Scoreboard() {
  const teams = useGameStore((s) => s.teams);
  const currentTeamIndex = useGameStore((s) => s.currentTeamIndex);
  return (
    <section aria-label="Scoreboard">
      <ul className="flex flex-wrap items-end justify-center gap-x-10 gap-y-6 sm:gap-x-14">
        {teams.map((team, index) => {
          const isActive = index === currentTeamIndex;
          return (
            <li
              key={team.id}
              className={cn(
                "min-w-0 max-w-full wrap-anywhere text-center",
                isActive ? "text-foreground" : "text-muted-foreground",
              )}
            >
              <p className="section-label text-inherit">
                <bdi>{team.name}</bdi>
                {isActive ? <span className="sr-only">Current team</span> : null}
              </p>
              <p className="mt-1 text-5xl font-bold tabular tracking-tight sm:text-6xl">
                {team.score}
              </p>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
