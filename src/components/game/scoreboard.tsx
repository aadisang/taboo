import { clsx } from "clsx";
import { useGameStore } from "@/stores/game-store";

export function Scoreboard() {
  const teams = useGameStore((s) => s.teams);
  const currentTeamIndex = useGameStore((s) => s.currentTeamIndex);
  const compact = teams.length > 3;
  return (
    <section aria-label="Scoreboard">
      <ul
        className={clsx(
          "flex flex-wrap items-end justify-center",
          compact ? "gap-y-2 sm:gap-y-4" : "gap-x-6 gap-y-3 sm:gap-x-14",
        )}
      >
        {teams.map((team, index) => {
          const isActive = index === currentTeamIndex;
          return (
            <li
              key={team.id}
              className={clsx(
                "min-w-0 max-w-full wrap-anywhere text-center",
                compact && "w-1/4 px-1",
                isActive ? "text-foreground" : "text-muted-foreground",
              )}
            >
              <p className="ph-no-capture section-label text-inherit!">
                <bdi>{team.name}</bdi>
                {isActive ? <span className="sr-only">Current team</span> : null}
              </p>
              <p
                className={clsx(
                  "font-bold tabular tracking-tight",
                  compact ? "text-2xl sm:text-4xl" : "mt-1 text-5xl sm:text-6xl",
                )}
              >
                <span key={team.score} className="score-value inline-block">
                  {team.score}
                </span>
              </p>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
