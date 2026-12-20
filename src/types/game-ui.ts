import type { QueryStatus } from "@tanstack/react-query";
import type { ComponentType } from "react";
import type { RoundStatus } from "./round";

export type GameDialog = "settings" | "help";
export type DialogState = ComponentType<{ onClose: () => void }> | "loading" | "error" | null;

export type GameShortcuts = {
  status: RoundStatus;
  enabled: boolean;
  onStart: () => void;
  onHelp: () => void;
};

export type GameHeaderProps = {
  onOpenSettings: () => void;
  onOpenHelp: () => void;
};

export type RoundPanelProps = {
  deckStatus: QueryStatus;
  onStartRound: () => void;
};
