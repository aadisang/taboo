import { clsx } from "clsx";
import { MAX_TEAMS } from "@/config/game";
import { useGameStore } from "@/stores/game-store";

export function Scoreboard({ initial }: { initial: boolean }) {
  const teams = useGameStore((s) => s.teams);
  const currentTeamIndex = useGameStore((s) => s.currentTeamIndex);
  return (
    <section aria-label="Scoreboard">
      {initial && (
        <div aria-hidden="true" className="scores score-skeleton hidden">
          {Array.from({ length: MAX_TEAMS }, (_, index) => (
            <div key={index} className="flex flex-col items-center">
              <span className="section-label flex h-lh items-center">
                <span className="h-2.5 w-11 rounded-sm bg-border" />
              </span>
              <span className="score flex h-lh items-center">
                <span className="h-[0.75em] w-[0.8em] rounded-sm bg-border" />
              </span>
            </div>
          ))}
        </div>
      )}
      <ul className={clsx("scores flex", teams.length > 3 && "compact")}>
        {teams.map((team, index) => {
          const isActive = index === currentTeamIndex;
          return (
            <li
              key={team.id}
              className={clsx(
                "min-w-0 text-center",
                isActive ? "text-foreground" : "text-muted-foreground",
              )}
            >
              <p className="ph-no-capture section-label truncate text-inherit!" title={team.name}>
                <bdi>{team.name}</bdi>
                {isActive ? <span className="sr-only">Current team</span> : null}
              </p>
              <p className="score font-bold tabular tracking-tight wrap-anywhere">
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
