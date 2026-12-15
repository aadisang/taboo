import { Button } from "@/components/ui/button";
import { playCard, togglePause } from "@/lib/game/round-actions";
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
      <section id="main-content" className="text-center">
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
        <Button className="mt-8" onClick={() => togglePause("button")}>
          Resume round
        </Button>
      </section>
    );
  }

  const current = round?.cards[round.current];
  if (current) {
    return (
      <section id="main-content">
        <GameCard card={current} />
        <div className="mt-10 grid grid-cols-2 gap-2">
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
    <section id="main-content" className="space-y-8">
      {!hasPlayed && (
        <div className="w-full rounded-xl border border-border bg-muted/30 p-5">
          <h2 className="section-label mb-4">How to play</h2>
          <GameRules />
        </div>
      )}
      <div className="text-center">
        {deckStatus === "error" && (
          <p role="alert" className="mb-3 text-sm">
            Couldn’t load the cards.
          </p>
        )}
        <Button size="lg" loading={deckStatus === "pending"} onClick={onStartRound}>
          {deckStatus === "error" ? "Try again" : "Start round"}
        </Button>
      </div>
    </section>
  );
}
