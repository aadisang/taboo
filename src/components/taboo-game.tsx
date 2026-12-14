"use client";

import { lazy, Suspense, useState } from "react";
import { GameArea } from "@/components/game-area";
import { GameHeader } from "@/components/game-header";
import { KeyboardShortcuts } from "@/components/keyboard-shortcuts";
import { ScoreDisplay } from "@/components/score-display";
import { useGameKeyboard } from "@/hooks/use-game-keyboard";
import { useRound } from "@/hooks/use-round";
import { trackFeature } from "@/lib/analytics";
import type { InputMethod } from "@/types/game";

const HelpDialog = lazy(() => import("@/components/dialogs/help-dialog"));
const SettingsDialog = lazy(() => import("@/components/dialogs/settings-dialog"));

export function TabooGame() {
  const round = useRound();
  const [dialog, setDialog] = useState<"settings" | "help" | null>(null);
  function open(name: "settings" | "help", input: InputMethod) {
    setDialog(name);
    trackFeature(name, input);
  }
  const close = () => setDialog(null);

  useGameKeyboard(round, () => open("help", "shortcut"), dialog === null);

  return (
    <>
      <main className="mx-auto flex w-full max-w-2xl flex-1 flex-col px-6 pt-2 pb-8 lg:max-w-3xl">
        <GameHeader
          timeRemaining={round.timeRemaining}
          onOpenSettings={() => open("settings", "button")}
          onOpenHelp={() => open("help", "button")}
        />
        <div className="flex flex-1 flex-col justify-center gap-12">
          <ScoreDisplay />
          <GameArea
            deckStatus={round.deckStatus}
            isPaused={round.isPaused}
            onStartRound={() => round.start("button")}
            onTogglePause={() => round.togglePause("button")}
          />
        </div>
        <footer className="mt-12">
          <KeyboardShortcuts isPaused={round.isPaused} />
        </footer>
      </main>
      <Suspense fallback={null}>
        {dialog === "help" && <HelpDialog onClose={close} />}
        {dialog === "settings" && <SettingsDialog onClose={close} />}
      </Suspense>
    </>
  );
}
