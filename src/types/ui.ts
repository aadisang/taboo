import type { QueryStatus } from "@tanstack/react-query";
import type { ComponentType } from "react";
import type { RoundStatus } from "./round";

export type DialogState = ComponentType<{ onClose: () => void }> | "loading" | "error" | null;

export type ShortcutOptions = {
  status: RoundStatus;
  enabled: boolean;
  helpOpen: boolean;
  onStart: () => void;
  onHelp: () => void;
};

export type HeaderProps = {
  onOpenSettings: () => void;
  onPreloadSettings: () => void;
  settingsLoading: boolean;
  helpOpen: boolean;
};

export type RoundProps = {
  deckStatus: QueryStatus;
  onStartRound: () => void;
};
