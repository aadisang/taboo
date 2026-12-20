"use client";

import { useQuery } from "@tanstack/react-query";
import { useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { Spinner } from "@/components/ui/spinner";
import { useGameShortcuts } from "@/hooks/use-game-shortcuts";
import { trackFeature } from "@/lib/analytics/game-events";
import { startRound, togglePause } from "@/lib/game/round-actions";
import { deckQuery } from "@/lib/queries/deck-query";
import { selectRoundStatus, useGameStore, useSaveFailed } from "@/stores/game-store";
import type { InputMethod } from "@/types/game";
import type { DialogState } from "@/types/game-ui";
import { GameHeader } from "./game-header";
import { GameHelp } from "./game-help";
import { KeyboardShortcuts } from "./keyboard-shortcuts";
import { RoundPanel } from "./round-panel";
import { Scoreboard } from "./scoreboard";

// Only a loaded component is kept, so a failed download is retried on the next attempt.
let settingsDialog: Exclude<DialogState, string | null> | undefined;
const loadSettings = async () =>
  (settingsDialog ??= (await import("@/components/dialogs/settings-dialog")).default);
// Speculative: failures stay silent here and surface when Settings is actually opened.
const warmSettings = () => void loadSettings().catch(() => {});

// Module-level so its identity is stable: React runs it once after hydration.
function warmSettingsWhenIdle() {
  if (typeof requestIdleCallback !== "function") {
    const timer = setTimeout(warmSettings, 2000);
    return () => clearTimeout(timer);
  }
  const idle = requestIdleCallback(warmSettings, { timeout: 5000 });
  return () => cancelIdleCallback(idle);
}

export function TabooGame() {
  const deck = useQuery(deckQuery);
  const status = useGameStore(selectRoundStatus);
  const initial = useGameStore((state) => state === useGameStore.getInitialState());
  const saveFailed = useSaveFailed();
  const [Dialog, setDialog] = useState<DialogState>(null);
  const hasPlayed = useGameStore((s) => s.roundNumber > 0);
  const help = useRef<HTMLElement>(null);
  const [helpOpen, setHelpOpen] = useState(false);

  function start(input: InputMethod) {
    if (deck.isError) return void deck.refetch();
    if (deck.data) startRound(deck.data, input);
  }

  async function openSettings() {
    if (Dialog === "loading") return;
    // Keyboard activation doesn't light-dismiss Help, which would stay above the form.
    help.current?.hidePopover();
    if (status === "playing") togglePause("button");
    const warmed = settingsDialog;
    if (warmed) {
      setDialog(() => warmed);
    } else {
      setDialog("loading");
      try {
        const component = await loadSettings();
        setDialog(() => component);
      } catch {
        // A failed chunk download must leave the current round playable.
        setDialog("error");
        return;
      }
    }
    trackFeature("settings", "button");
  }

  const close = () => setDialog(null);

  useGameShortcuts({
    status,
    helpOpen,
    enabled: Dialog === null || Dialog === "error",
    onStart: () => start("shortcut"),
    onHelp: () => help.current?.togglePopover(),
  });

  return (
    <>
      {saveFailed && (
        <p
          role="alert"
          className="absolute inset-x-0 top-0 grid h-12 place-items-center bg-muted px-4 text-center text-xs"
        >
          Can’t save this game. Keep this tab open to continue playing.
        </p>
      )}
      <main
        ref={warmSettingsWhenIdle}
        data-initial={initial || undefined}
        className="mx-auto flex w-full max-w-2xl flex-1 flex-col px-4 pt-2 pb-4 sm:px-6 sm:pb-8 lg:max-w-3xl"
      >
        <GameHeader
          onOpenSettings={openSettings}
          onWarmSettings={warmSettings}
          helpOpen={helpOpen}
        />
        {hasPlayed && (
          <GameHelp
            ref={help}
            onBeforeToggle={(event) => {
              const opening = event.newState === "open";
              setHelpOpen(opening);
              if (!opening) return;
              const input = event.nativeEvent.source ? "button" : "shortcut";
              if (status === "playing") togglePause(input);
              trackFeature("help", input);
            }}
          />
        )}
        <div
          className="game-content flex flex-1 flex-col gap-6 sm:gap-12"
          inert={Dialog === "loading"}
        >
          <p className="restoring hidden text-center text-muted-foreground" role="status">
            Restoring game…
          </p>
          <Scoreboard />
          <RoundPanel key={status} deckStatus={deck.status} onStartRound={() => start("button")} />
        </div>
        <footer className="mt-6 hidden pointer-fine:block sm:mt-12">
          <KeyboardShortcuts status={status} />
        </footer>
      </main>
      {Dialog === "loading" ? (
        <Spinner className="fixed right-4 bottom-4 size-5" />
      ) : Dialog === "error" ? (
        <div
          role="alert"
          className="fixed inset-x-0 bottom-0 flex items-center justify-center gap-3 bg-popover p-3"
        >
          Couldn’t open the dialog. Check your connection and try again.
          <Button size="sm" onClick={close}>
            Dismiss
          </Button>
        </div>
      ) : (
        Dialog && <Dialog onClose={close} />
      )}
    </>
  );
}
