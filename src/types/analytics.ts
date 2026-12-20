import type { InputMethod } from "./game";
import type { CardOutcome } from "./round";

export type AnalyticsEvent =
  | "game_started"
  | "round_started"
  | "round_completed"
  | "round_abandoned"
  | "card_played"
  | "settings_saved"
  | "feature_used"
  | "banner_interaction"
  | "deck_loaded";

export type GameFeature = "help" | "settings" | "reset" | "previous" | "pause" | "resume";

export type CardPlay = { activeMs: number; skipStreak: number } & (
  | { outcome: CardOutcome; input: InputMethod }
  | { outcome: "timeout"; input: "timer" }
);
