import { clsx } from "clsx";
import { maxTeams } from "@/config/game";
import { useGame } from "@/store/game";

export function Scoreboard({ initial }: { initial: boolean }) {
  const teams = useGame((state) => state.teams);
  const currentTeamIndex = useGame((state) => state.currentTeamIndex);
  const scoreLength = Math.max(...teams.map((team) => String(team.score).length));
  // Allow two thirds of an em per character, including the minus sign.
  const fontSize = `min(1em, ${150 / scoreLength}cqi)`;
  return (
    <section aria-label="Scoreboard">
      {initial && (
        <div aria-hidden="true" className="scores score-skeleton hidden">
          {Array.from({ length: maxTeams }, (_, index) => (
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
              <p className="score flex h-lh items-center justify-center font-bold tabular tracking-tight whitespace-nowrap">
                <span key={team.score} className="score-value" style={{ fontSize }}>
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
