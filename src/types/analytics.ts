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

export type Feature = "help" | "settings" | "reset" | "previous" | "pause" | "resume";

export type CardPlay =
  | { outcome: CardOutcome; input: InputMethod; timeLeftMs: number; skipStreak: number }
  | { outcome: "timeout"; input: "timer"; timeLeftMs: 0; skipStreak: 0 };
