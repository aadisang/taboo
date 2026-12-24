import { Button } from "@/components/ui/button";
import { playCard, togglePause, togglePreview } from "@/game/round";
import { useGame } from "@/store/game";
import type { RoundProps } from "@/types/ui";
import { Card } from "./card";
import { Rules } from "./rules";

export function Round({ deckStatus, onStartRound }: RoundProps) {
  const round = useGame((state) => state.round);
  const hasPlayed = useGame((state) => state.roundNumber > 0);
  if (round && round.timer.pausedAt !== null) {
    const previous = round.showPrevious && round.previous !== null && round.cards[round.previous];
    return (
      <section id="main-content" className="round-panel text-center">
        {previous ? (
          <>
            <Card card={previous} />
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
              aria-pressed={round.showPrevious}
              onClick={() => togglePreview("button")}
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
        <Card card={current} />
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
      className={hasPlayed ? "round-panel between-rounds" : "round-panel welcome gap-6"}
    >
      {!hasPlayed && (
        <div className="w-full">
          <h2 className="section-label mb-3">How to play</h2>
          <Rules />
        </div>
      )}
      <div className="relative text-center">
        {deckStatus === "error" && (
          <p role="alert" className="absolute inset-x-0 bottom-full mb-1 text-sm">
            Cannot load the cards.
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
