"use client";

import { useHotkeys } from "@tanstack/react-hotkeys";
import { correct, skip, togglePrevious } from "@/stores/round";
import type { useRound } from "./use-round";

export function useGameKeyboard(
  { active, isPaused, start, togglePause }: ReturnType<typeof useRound>,
  openHelp: () => void,
  enabled: boolean,
) {
  useHotkeys(
    enabled
      ? [
          // Space doubles as the primary action: mark correct during a round,
          // start the round otherwise. Disabled when paused so the player can't
          // score a card they can't see.
          {
            hotkey: "Space",
            callback: () => (active ? correct("shortcut") : start("shortcut")),
            options: {
              enabled: !isPaused,
              meta: {
                name: "Correct",
                description: "Mark the current card as correct or start a round",
              },
            },
          },
          {
            hotkey: "S",
            callback: () => skip("shortcut"),
            options: {
              enabled: active && !isPaused,
              meta: { name: "Skip", description: "Skip the current card" },
            },
          },
          {
            hotkey: "P",
            callback: () => togglePause("shortcut"),
            options: {
              enabled: active,
              meta: { name: "Pause", description: "Pause or resume the round" },
            },
          },
          {
            hotkey: "Backspace",
            callback: togglePrevious,
            options: {
              enabled: isPaused,
              meta: { name: "Previous", description: "Preview the previous card" },
            },
          },
          {
            hotkey: { key: "/", shift: true },
            callback: openHelp,
            options: {
              meta: { name: "Help", description: "Open the help dialog" },
            },
          },
        ]
      : [],
    { requireReset: true },
  );
}
