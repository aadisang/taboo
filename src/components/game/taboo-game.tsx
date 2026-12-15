"use client";

import { useQuery } from "@tanstack/react-query";
import { lazy, Suspense, useState } from "react";
import { useGameShortcuts } from "@/hooks/use-game-shortcuts";
import { trackFeature } from "@/lib/analytics/game-events";
import { startRound } from "@/lib/game/round-actions";
import { deckQuery } from "@/lib/queries/deck-query";
import { selectRoundStatus, useGameStore } from "@/stores/game-store";
import type { InputMethod } from "@/types/game";
import type { GameDialog } from "@/types/game-ui";
import { GameHeader } from "./game-header";
import { KeyboardShortcuts } from "./keyboard-shortcuts";
import { RoundPanel } from "./round-panel";
import { Scoreboard } from "./scoreboard";

const HelpDialog = lazy(() => import("@/components/dialogs/help-dialog"));
const SettingsDialog = lazy(() => import("@/components/dialogs/settings-dialog"));

export function TabooGame() {
  const deck = useQuery(deckQuery);
  const status = useGameStore(selectRoundStatus);
  const [dialog, setDialog] = useState<GameDialog | null>(null);

  function start(input: InputMethod) {
    if (deck.isError) return void deck.refetch();
    if (deck.data) startRound(deck.data, input);
  }

  function open(name: GameDialog, input: InputMethod) {
    setDialog(name);
    trackFeature(name, input);
  }

  const close = () => setDialog(null);

  useGameShortcuts({
    status,
    enabled: dialog === null,
    onStart: () => start("shortcut"),
    onHelp: () => open("help", "shortcut"),
  });

  return (
    <>
      <main className="mx-auto flex w-full max-w-2xl flex-1 flex-col px-6 pt-2 pb-8 lg:max-w-3xl">
        <GameHeader
          onOpenSettings={() => open("settings", "button")}
          onOpenHelp={() => open("help", "button")}
        />
        <div className="flex flex-1 flex-col justify-center gap-12">
          <Scoreboard />
          <RoundPanel deckStatus={deck.status} onStartRound={() => start("button")} />
        </div>
        <footer className="mt-12">
          <KeyboardShortcuts isPaused={status === "paused"} />
        </footer>
      </main>
      <Suspense fallback={null}>
        {dialog === "help" && <HelpDialog onClose={close} />}
        {dialog === "settings" && <SettingsDialog onClose={close} />}
      </Suspense>
    </>
  );
}
