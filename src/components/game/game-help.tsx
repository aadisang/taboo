import { X } from "lucide-react";
import type { ComponentProps } from "react";
import { GameRules } from "@/components/game/game-rules";
import { Button } from "@/components/ui/button";

export function GameHelp(props: ComponentProps<"section">) {
  return (
    <section
      id="game-help"
      popover="auto"
      aria-labelledby="help-title"
      className="fixed inset-0 m-auto max-h-[calc(100dvh-2rem)] w-[calc(100%-2rem)] max-w-md overflow-y-auto overscroll-contain rounded-xl border border-border bg-popover px-5 pb-5 text-foreground shadow-xl"
      {...props}
    >
      <div className="sticky top-0 flex items-center justify-between bg-popover py-3">
        <h2 id="help-title" className="text-base font-semibold">
          How to play
        </h2>
        <Button
          variant="ghost"
          size="icon"
          aria-label="Close help"
          popoverTarget="game-help"
          popoverTargetAction="hide"
        >
          <X />
        </Button>
      </div>
      <GameRules />
    </section>
  );
}
