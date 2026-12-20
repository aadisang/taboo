import { Button } from "@/components/ui/button";
import { playCard, togglePause, togglePrevious } from "@/lib/game/round-actions";
import { useGameStore } from "@/stores/game-store";
import type { RoundPanelProps } from "@/types/game-ui";
import { GameCard } from "./game-card";
import { GameRules } from "./game-rules";

export function RoundPanel({ deckStatus, onStartRound }: RoundPanelProps) {
  const round = useGameStore((s) => s.round);
  const hasPlayed = useGameStore((s) => s.roundNumber > 0);
  if (round && round.timer.pausedAt !== null) {
    const previous = round.previewing && round.previous !== null && round.cards[round.previous];
    return (
      <section id="main-content" className="round-panel text-center">
        {previous ? (
          <>
            <GameCard card={previous} />
            <p className="mt-4 text-xs uppercase tracking-wider text-muted-foreground">
              Previous card · paused
            </p>
          </>
        ) : (
          <h2 className="text-2xl font-semibold tracking-tight">Round paused</h2>
        )}
        <div className="mt-6 flex flex-wrap justify-center gap-2">
          {round.previous !== null && (
            <Button
              variant="outline"
              aria-pressed={round.previewing}
              onClick={() => togglePrevious("button")}
            >
              Previous card
            </Button>
          )}
          <Button onClick={() => togglePause("button")}>Resume round</Button>
        </div>
      </section>
    );
  }

  const current = round?.cards[round.current];
  if (current) {
    return (
      <section id="main-content" className="round-panel">
        <GameCard card={current} />
        <div className="mt-6 grid grid-cols-2 gap-2 sm:mt-10">
          <Button variant="outline" size="lg" onClick={() => playCard("skip", "button")}>
            Skip
          </Button>
          <Button size="lg" onClick={() => playCard("correct", "button")}>
            Correct
          </Button>
        </div>
      </section>
    );
  }

  return (
    <section
      id="main-content"
      className={
        hasPlayed ? "round-panel pb-32" : "flex flex-col-reverse gap-6 sm:flex-col sm:gap-8"
      }
    >
      {!hasPlayed && (
        <div className="w-full rounded-xl border border-border bg-muted/30 p-5">
          <h2 className="section-label mb-4">How to play</h2>
          <GameRules />
        </div>
      )}
      <div className="relative text-center">
        {deckStatus === "error" && (
          <p role="alert" className="absolute inset-x-0 bottom-full mb-1 text-sm">
            Couldn’t load the cards.
          </p>
        )}
        <Button
          size="lg"
          className="min-w-28 sm:min-w-24"
          loading={deckStatus === "pending"}
          onClick={onStartRound}
        >
          {deckStatus === "error" ? "Try again" : "Start round"}
        </Button>
      </div>
    </section>
  );
}
