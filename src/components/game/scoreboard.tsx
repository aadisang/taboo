import { clsx } from "clsx";
import { MAX_TEAMS } from "@/config/game";
import { useGameStore } from "@/stores/game-store";

export function Scoreboard({ initial }: { initial: boolean }) {
  const teams = useGameStore((s) => s.teams);
  const currentTeamIndex = useGameStore((s) => s.currentTeamIndex);
  const compact = teams.length > 3;
  return (
    <section aria-label="Scoreboard">
      {initial && (
        <div aria-hidden="true" className="score-skeleton hidden flex-wrap justify-center">
          {Array.from({ length: MAX_TEAMS }, (_, index) => (
            <div key={index} className="flex flex-col items-center">
              <span className="section-label flex items-center">
                <span className="h-2.5 w-11 rounded-sm bg-border" />
              </span>
              <span className="mt-1 flex h-lh items-center text-5xl sm:text-6xl">
                <span className="h-[0.75em] w-[0.8em] rounded-sm bg-border" />
              </span>
            </div>
          ))}
        </div>
      )}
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
