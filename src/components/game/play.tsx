"use client";

import { useQuery } from "@tanstack/react-query";
import { useRef, useState } from "react";
import { trackFeature } from "@/analytics/game";
import { Button } from "@/components/ui/button";
import { startRound, togglePause } from "@/game/round";
import { useShortcuts } from "@/hooks/use-shortcuts";
import { deckQuery } from "@/query/deck";
import { getRoundStatus, useGame, useSaveFailed } from "@/store/game";
import type { InputMethod } from "@/types/game";
import type { DialogState } from "@/types/ui";
import { Header } from "./header";
import { Help } from "./help";
import { Round } from "./round";
import { Scoreboard } from "./scoreboard";
import { Shortcuts } from "./shortcuts";

let settingsDialog: Exclude<DialogState, string | null> | undefined;
const loadSettings = async () =>
  (settingsDialog ??= (await import("@/components/dialog/settings")).default);

const preloadSettings = () => void loadSettings().catch(() => {});

function schedulePreload() {
  if (typeof requestIdleCallback !== "function") {
    const timer = setTimeout(preloadSettings, 2000);
    return () => clearTimeout(timer);
  }
  const idle = requestIdleCallback(preloadSettings, { timeout: 5000 });
  return () => cancelIdleCallback(idle);
}

export function Game() {
  const deck = useQuery(deckQuery);
  const status = useGame(getRoundStatus);
  const initial = useGame((state) => state === useGame.getInitialState());
  const saveFailed = useSaveFailed();
  const [Dialog, setDialog] = useState<DialogState>(null);
  const hasPlayed = useGame((state) => state.roundNumber > 0);
  const help = useRef<HTMLElement>(null);
  const [helpOpen, setHelpOpen] = useState(false);

  function start(input: InputMethod) {
    if (deck.data) startRound(deck.data, input);
    else if (deck.isError) void deck.refetch();
  }

  async function openSettings() {
    if (Dialog === "loading") return;

    // Keyboard input can leave Help open above Settings.
    help.current?.hidePopover();
    if (status === "playing") togglePause("button");
    const loaded = settingsDialog;
    if (loaded) {
      setDialog(() => loaded);
    } else {
      setDialog("loading");
      try {
        const component = await loadSettings();
        setDialog(() => component);
      } catch {
        setDialog("error");
        return;
      }
    }
    trackFeature("settings", "button");
  }

  const close = () => setDialog(null);

  useShortcuts({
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
          The browser cannot save this game. Keep this tab open to continue.
        </p>
      )}
      <main
        ref={schedulePreload}
        data-initial={initial || undefined}
        className="mx-auto flex w-full max-w-2xl flex-1 flex-col px-4 pt-2 pb-4 sm:px-6 sm:pb-8 lg:max-w-3xl"
      >
        <Header
          onOpenSettings={openSettings}
          onPreloadSettings={preloadSettings}
          settingsLoading={Dialog === "loading"}
          helpOpen={helpOpen}
        />
        {hasPlayed && (
          <Help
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
          <Scoreboard initial={initial} />
          <Round
            key={status}
            deckStatus={deck.data ? "success" : deck.status}
            onStartRound={() => start("button")}
          />
        </div>
        <footer className="mt-6 hidden pointer-fine:block sm:mt-12">
          <Shortcuts status={status} />
        </footer>
      </main>
      {Dialog === "error" ? (
        <div
          role="alert"
          className="fixed inset-x-0 bottom-0 flex items-center justify-center gap-3 bg-popover p-3"
        >
          Cannot open Settings. Check your connection and try again.
          <Button size="sm" onClick={close}>
            Dismiss
          </Button>
        </div>
      ) : (
        Dialog && Dialog !== "loading" && <Dialog onClose={close} />
      )}
    </>
  );
}
