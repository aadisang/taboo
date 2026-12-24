import type { QueryStatus } from "@tanstack/react-query";
import type { ComponentType } from "react";
import type { RoundStatus } from "./round";

export type DialogState = ComponentType<{ onClose: () => void }> | "loading" | "error" | null;

export type GameShortcuts = {
  status: RoundStatus;
  enabled: boolean;
  helpOpen: boolean;
  onStart: () => void;
  onHelp: () => void;
};

export type GameHeaderProps = {
  onOpenSettings: () => void;
  onWarmSettings: () => void;
  settingsLoading: boolean;
  helpOpen: boolean;
};

export type RoundPanelProps = {
  deckStatus: QueryStatus;
  onStartRound: () => void;
};
