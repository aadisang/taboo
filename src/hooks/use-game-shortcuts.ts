import { useHotkeys } from "@tanstack/react-hotkeys";
import { playCard, togglePause, togglePrevious } from "@/lib/game/round-actions";
import type { GameShortcuts } from "@/types/game-ui";

export function useGameShortcuts({ status, enabled, onStart, onHelp }: GameShortcuts) {
  useHotkeys(
    [
      {
        hotkey: "Space",
        callback: status === "idle" ? onStart : () => playCard("correct", "shortcut"),
        options: { enabled: enabled && status !== "paused" },
      },
      {
        hotkey: "S",
        callback: () => playCard("skip", "shortcut"),
        options: { enabled: enabled && status === "playing" },
      },
      {
        hotkey: "P",
        callback: () => togglePause("shortcut"),
        options: { enabled: enabled && status !== "idle" },
      },
      {
        hotkey: "Backspace",
        callback: () => togglePrevious("shortcut"),
        options: { enabled: enabled && status === "paused" },
      },
      { hotkey: { key: "/", shift: true }, callback: onHelp, options: { enabled } },
    ],
    { requireReset: true },
  );
}
