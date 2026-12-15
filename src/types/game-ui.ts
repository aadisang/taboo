import type { QueryStatus } from "@tanstack/react-query";
import type { RoundStatus } from "./round";

export type GameDialog = "settings" | "help";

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
